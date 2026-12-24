import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { dashboardPathForRole } from "./lib/api";
import { auth } from "./lib/auth";
import { ensureMongoConnected } from "./lib/mongo";

// Proxy gate: unauthenticated users go to Sign In; authenticated users are
// bounced to their own role dashboard when they enter another role's area.
// Blocked users cannot reach app routes (they are also rejected by Express
// on every API call and cannot create sessions via Better Auth).
// Express re-verifies role + ownership on every API call regardless.
export const proxy = async (request: NextRequest) => {
  await ensureMongoConnected().catch(() => undefined);
  // `headers()` from next/headers does not reliably carry the incoming
  // request cookies in production — always pass the actual request headers
  // so the session cookie is seen. Cookie cache is disabled so role changes
  // (e.g. promotion to admin in MongoDB) take effect immediately.
  const session = await auth.api
    .getSession({
      headers: request.headers,
      query: { disableCookieCache: true },
    })
    .catch(() => null);
  const user = session?.user as
    | { role?: string; isBlocked?: boolean }
    | undefined;

  if (!user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  if (user.isBlocked) {
    return NextResponse.redirect(new URL("/login?blocked=1", request.url));
  }

  const role = user.role || "customer";
  const { pathname } = request.nextUrl;

  const legacyCustomer = pathname === "/dashboard"; // convenience redirect
  if (legacyCustomer)
    return NextResponse.redirect(
      new URL(dashboardPathForRole(role), request.url),
    );

  const required = pathname.startsWith("/dashboard/admin")
    ? "admin"
    : pathname.startsWith("/dashboard/vendor")
      ? "vendor"
      : pathname.startsWith("/dashboard/customer")
        ? "customer"
        : null;

  // Every role stays in its own dashboard area (no Admin cross-role bypass).
  if (required && required !== role) {
    return NextResponse.redirect(
      new URL(dashboardPathForRole(role), request.url),
    );
  }
};

export const config = {
  matcher: [
    "/profile",
    "/dashboard",
    "/dashboard/:path*",
    // Guard item detail (one or more segments, so public /menu list stays
    // public) and payment pages so unauthenticated/blocked users are
    // bounced to login before they can reach protected APIs.
    "/menu/:path+",
    "/payment/:path*",
  ],
};
