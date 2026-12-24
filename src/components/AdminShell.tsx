"use client";

import {
  CircleCheck,
  Clock3,
  LayoutGrid,
  LogOut,
  Pizza,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { authClient } from "@/lib/auth-client";

interface AdminLink {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const LINKS: AdminLink[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutGrid },
  { href: "/dashboard/admin/users", label: "All Users", icon: Users },
  { href: "/dashboard/admin/vendors", label: "All Vendors", icon: Store },
  {
    href: "/dashboard/admin/customers",
    label: "All Customers",
    icon: ShoppingBag,
  },
  {
    href: "/dashboard/admin/approvals",
    label: "Pizza Approvals",
    icon: CircleCheck,
  },
  { href: "/dashboard/admin/pizzas", label: "All Pizzas", icon: Pizza },
  { href: "/dashboard/admin/orders", label: "All Orders", icon: Clock3 },
  {
    href: "/dashboard/admin/payments",
    label: "Payment Records",
    icon: ShieldCheck,
  },
  { href: "/profile", label: "Settings", icon: Settings },
];

export default function AdminShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = authClient.useSession();
  const user = data?.user as
    | { name?: string; email?: string; role?: string; image?: string | null }
    | undefined;

  const displayName = user?.name || "Admin";
  const roleLabel = (user?.role || "admin").toUpperCase();
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    await authClient.signOut().catch(() => undefined);
    router.replace("/login");
    router.refresh();
  };

  const isActive = (href: string) =>
    pathname === href ||
    (href !== "/dashboard/admin" && pathname.startsWith(`${href}/`));

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
      <aside className="rounded-3xl border border-border bg-card p-3 shadow-sm lg:sticky lg:top-6 lg:flex lg:h-[calc(100vh-3rem)] lg:flex-col lg:min-h-[400px]">
        {/* Navigation Links */}
        <nav className="grid grid-cols-2 gap-1.5 min-[480px]:grid-cols-3 lg:flex lg:flex-col lg:overflow-visible">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`group flex min-w-0 items-center gap-2 rounded-2xl px-3 py-2.5 text-sm transition-all duration-200 sm:px-3.5 lg:gap-3 ${
                  active
                    ? "bg-brand-gradient font-semibold text-primary-foreground shadow-sm"
                    : "font-medium text-foreground/80 hover:bg-brand-light hover:text-brand"
                }`}
              >
                <Icon
                  className={`size-[18px] shrink-0 transition-transform duration-200 ${
                    active ? "" : "group-hover:scale-105"
                  }`}
                />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Admin Profile & Logout Card */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-brand/15 bg-brand-light/60 p-3 dark:bg-brand-light/40 lg:mt-auto lg:w-full lg:flex-col lg:items-start">
          <div className="flex w-full min-w-0 items-center gap-3">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={displayName}
                className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-background shadow-sm"
              />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-primary-foreground ring-2 ring-background shadow-sm">
                {initials || "AD"}
              </span>
            )}
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold text-foreground">
                {displayName}
              </span>
              <span className="block truncate text-xs font-medium text-brand">
                {roleLabel === "ADMIN" ? "Admin" : roleLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="ml-auto flex shrink-0 items-center justify-center gap-2 rounded-xl border border-destructive/20 bg-card px-4 py-2 text-sm font-semibold text-destructive shadow-xs transition-all duration-200 hover:bg-destructive hover:text-white active:scale-[0.98] lg:ml-0 lg:mt-3 lg:w-full"
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <section className="min-w-0 break-words">
        <header className="mb-6 border-b border-border/70 pb-4">
          <h1 className="break-words text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground break-words">
            <span>{displayName}</span>
            <span className="text-border">•</span>
            <span className="inline-flex items-center rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-semibold text-brand">
              {(user?.role || "admin").toLowerCase() === "admin"
                ? "Admin"
                : (user?.role ?? "admin")}
            </span>
          </p>
        </header>
        {children}
      </section>
    </div>
  );
}