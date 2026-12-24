import Link from "next/link";
import type { ReactNode } from "react";

export interface DashLink {
  href: string;
  label: string;
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    approved:
      "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
    accepted:
      "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
    cancelled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    succeeded:
      "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
    failed: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
  };
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[status] || "bg-muted text-muted-foreground"}`}
    >
      {status}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-extrabold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function DashboardShell({
  title,
  subtitle,
  links,
  children,
}: {
  title: string;
  subtitle?: string;
  links: DashLink[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
      <aside className="lg:sticky lg:top-8 lg:self-start">
        <h1 className="text-2xl font-extrabold tracking-tight break-words">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-muted-foreground break-words">
            {subtitle}
          </p>
        )}
        <nav className="mt-5 flex flex-wrap gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:whitespace-nowrap">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="whitespace-nowrap rounded-lg border bg-card px-3 py-2 text-sm font-medium hover:bg-muted sm:text-xs sm:px-2 sm:py-1.5 lg:text-sm lg:px-3 lg:py-2"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="min-w-0 break-words">{children}</section>
    </div>
  );
}
