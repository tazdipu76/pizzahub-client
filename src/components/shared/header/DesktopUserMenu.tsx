"use client";

import { ChevronDown, LayoutDashboard, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import type { NavUser } from "./nav-items";

type DesktopUserMenuProps = {
  initialUser: NavUser | null;
  dashboardPath: string;
};

export default function DesktopUserMenu({
  initialUser,
  dashboardPath,
}: DesktopUserMenuProps) {
  // SSR-managed identity: `initialUser` is resolved on the server in
  // Navbar (fresh DB session, cache disabled) and passed in as a prop.
  // The client session hook is intentionally NOT used for identity here —
  // a pending/stale client session previously overrode the server avatar
  // and left the dropdown with a broken or missing profile image.
  const user = initialUser;
  // Only real http(s) URLs can be a persisted avatar; anything else
  // (blob:, relative paths, stale junk) falls back to initials.
  const avatarSrc =
    user?.image && /^https?:\/\//i.test(user.image) ? user.image : null;
  const [imgError, setImgError] = useState(false);

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = async () => {
    await authClient.signOut();
    toast.success("Logged out");
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  if (!user) {
    return (
      <div className="hidden items-center gap-2 md:flex">
        <Link
          href="/login"
          className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted"
        >
          Sign In
        </Link>
        <Link
          href="/signup"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Sign Up
        </Link>
      </div>
    );
  }

  return (
    <div className="relative hidden md:block" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border bg-background py-1 pl-1 pr-2 hover:bg-muted"
      >
        {avatarSrc && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={avatarSrc}
            src={avatarSrc}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-8 w-8 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {(user.name || user.email || "P")[0]?.toUpperCase()}
          </span>
        )}
        <span className="max-w-28 truncate text-sm font-medium">
          {user.name || user.email}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border bg-popover shadow-lg">
          <div className="flex items-center gap-3 border-b px-4 py-3">
            {avatarSrc && !imgError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={avatarSrc}
                src={avatarSrc}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {(user.name || user.email || "P")[0]?.toUpperCase()}
              </span>
            )}
            <span className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              <p className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium capitalize text-primary">
                {user.role || "customer"}
              </p>
            </span>
          </div>
          <Link
            href={dashboardPath}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted"
          >
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted"
          >
            <Settings className="h-4 w-4" /> Profile Settings
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-muted"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
