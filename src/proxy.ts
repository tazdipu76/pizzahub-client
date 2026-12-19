import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { dashboardPathForRole } from "./lib/api";
import { auth } from "./lib/auth";
import { ensureMongoConnected } from "./lib/mongo";

// Proxy gate: unauthenticated users go to Sign In; authenticated users are
// bounced to their own role dashboard when they enter another role's area.
// (Express re-verifies role + ownership on every API call regardless.)
export const proxy = async (request: NextRequest) => {
  await ensureMongoConnected().catch(() => undefined);
  // In proxy/middleware, `headers()` from next/headers does not reliably
  // carry the incoming request cookies in production (works in dev only) —
  // always pass the actual request headers so the session cookie is seen.
  // Cookie cache is disabled so role changes (e.g. promotion to admin in
  // MongoDB) take effect immediately instead of lingering up to 7 days.
  const session = await auth.api
    .getSession({
      headers: request.headers,
      query: { disableCookieCache: true },
    })
    .catch(() => null);
  const user = session?.user as { role?: string } | undefined;
  const { pathname } = request.nextUrl;

  if (!user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  const role = user.role || "customer";
  const required = pathname.startsWith("/dashboard/admin")
    ? "admin"
    : pathname.startsWith("/dashboard/vendor")
      ? "vendor"
      : pathname.startsWith("/dashboard/customer")
        ? "customer"
        : null;

  const legacyCustomer = pathname === "/dashboard"; // convenience redirect
  if (legacyCustomer)
    return NextResponse.redirect(
      new URL(dashboardPathForRole(role), request.url),
    );

  // Admins may preview customer/vendor areas; other roles stay in their lane.
  if (required && required !== role && role !== "admin") {
    return NextResponse.redirect(
      new URL(dashboardPathForRole(role), request.url),
    );
  }
};

export const config = {
  matcher: ["/profile", "/dashboard", "/dashboard/:path*"],
};
