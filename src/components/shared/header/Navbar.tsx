import { Pizza } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { dashboardPathForRole } from "@/lib/api";
import { auth } from "@/lib/auth"; // আপনার better-auth server instance path অনুযায়ী ঠিক করুন
import { ensureMongoConnected } from "@/lib/mongo";
import DesktopUserMenu from "./DesktopUserMenu";
import MobileNavMenu from "./MobileNavMenu";
import NavLinks from "./NavLinks";
import type { NavUser } from "./nav-items";
import ThemeToggle from "./ThemeToggle";

export default async function Navbar() {
  await ensureMongoConnected().catch(() => undefined);
  // Server-side session with the cookie cache disabled: the cached JWT
  // cookie can hold a stale user (e.g. image added after login) for up to
  // 7 days, which made the profile dropdown avatar missing/broken. Reading
  // fresh from the DB here makes name/avatar/role always current. This
  // server-rendered user is the ONLY identity source for the dropdown
  // menus below — they do not re-derive identity on the client.
  const session = await auth.api
    .getSession({
      headers: await headers(),
      query: { disableCookieCache: true },
    })
    .catch(() => null);

  const user = (session?.user as NavUser | undefined) ?? null;
  const dashboard = dashboardPathForRole(user?.role ?? undefined);

  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight"
        >
          <span className="bg-brand-gradient flex h-9 w-9 items-center justify-center rounded-full text-white">
            <Pizza className="h-5 w-5" />
          </span>
          Pizza<span className="text-primary">Hub</span>
        </Link>

        <NavLinks dashboardPath={dashboard} isAuthenticated={Boolean(user)} />

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <DesktopUserMenu initialUser={user} dashboardPath={dashboard} />
          <MobileNavMenu initialUser={user} dashboardPath={dashboard} />
        </div>
      </nav>
    </header>
  );
}
