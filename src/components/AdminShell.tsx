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
      <aside className="rounded-[28px] border bg-card p-3 lg:sticky lg:top-6 lg:flex lg:h-[calc(100vh-3rem)] lg:flex-col lg:min-h-[400px]">
        <nav className="grid grid-cols-2 gap-1 min-[480px]:grid-cols-3 lg:flex lg:flex-col lg:overflow-visible">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex min-w-0 items-center gap-2 rounded-full px-3 py-2.5 text-sm transition-colors sm:px-4 lg:gap-3 ${
                isActive(href)
                  ? "bg-[#d9e021] font-bold text-black shadow-sm"
                  : "font-medium text-foreground/80 hover:bg-muted"
              }`}
            >
              <Icon className="size-[18px] shrink-0" />
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-3 flex items-center gap-3 rounded-[24px] bg-[#dcebd6] p-3 lg:mt-auto lg:block lg:w-full lg:flex-col lg:items-start">
          <div className="flex min-w-0 items-center gap-3 w-full">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt=""
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-950 text-sm font-bold text-white">
                {initials || "AD"}
              </span>
            )}
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold">
                {displayName}
              </span>
              <span className="block text-xs text-muted-foreground truncate">
                {roleLabel === "ADMIN" ? "Admin" : roleLabel}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="ml-auto shrink-0 flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-red-600 shadow-sm transition-colors hover:bg-red-50 lg:ml-0 lg:w-full lg:mt-3"
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </aside>

      <section className="min-w-0 break-words">
        <header className="mb-6">
          <h1 className="break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground break-words">
            {displayName} ·{" "}
            {(user?.role || "admin").toLowerCase() === "admin"
              ? "Admin"
              : (user?.role ?? "admin")}
          </p>
        </header>
        {children}
      </section>
    </div>
  );
}
