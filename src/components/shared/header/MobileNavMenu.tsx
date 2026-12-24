"use client";

import { Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { type NavUser, PUBLIC_NAV_LINKS } from "./nav-items";

type MobileNavMenuProps = {
  initialUser: NavUser | null;
  dashboardPath: string;
};

export default function MobileNavMenu({
  initialUser,
  dashboardPath,
}: MobileNavMenuProps) {
  // SSR-managed identity (see DesktopUserMenu): server prop only, never
  // the client session hook — keeps the mobile avatar/name in sync with
  // the server-rendered Navbar.
  const user = initialUser;
  const avatarSrc =
    user?.image && /^https?:\/\//i.test(user.image) ? user.image : null;
  const [imgError, setImgError] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  const logout = async () => {
    await authClient.signOut();
    toast.success("Logged out");
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <button
        type="button"
        aria-label="Toggle menu"
        onClick={() => setMobileOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border md:hidden"
      >
        {mobileOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <MenuIcon className="h-5 w-5" />
        )}
      </button>

      {mobileOpen && (
        <div className="absolute left-0 top-full w-full border-t bg-background px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1 text-sm font-medium">
            {PUBLIC_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}

            {user ? (
              <>
                <div className="flex items-center gap-3 rounded-lg px-3 py-2">
                  {avatarSrc && !imgError ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={avatarSrc}
                      src={avatarSrc}
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {(user.name || user.email || "P")[0]?.toUpperCase()}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {user.name || user.email}
                    </span>
                    <span className="block text-xs capitalize text-muted-foreground">
                      {user.role || "customer"}
                    </span>
                  </span>
                </div>
                <Link
                  href={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-muted"
                >
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-muted"
                >
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg px-3 py-2 text-left text-destructive hover:bg-muted"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-muted"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-primary px-3 py-2 text-center font-semibold text-primary-foreground"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
