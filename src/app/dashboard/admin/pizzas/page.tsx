import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import AdminPizzasClient from "@/components/admin/AdminPizzasClient";
import type { MenuItem } from "@/lib/api";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "All Pizzas",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

interface AdminPizzasPageProps {
  searchParams: Promise<{
    status?: string | string[];
    search?: string | string[];
  }>;
}

const VALID_STATUSES = new Set(["all", "pending", "approved", "rejected"]);

async function getAdminPizzas(
  status: string,
  search: string,
  tokenRes: Awaited<ReturnType<typeof getServerHeaders>>,
): Promise<{
  items: MenuItem[];
  error: string | null;
}> {
  try {
    const qs = new URLSearchParams({ status });
    if (search.trim()) qs.set("search", search.trim());
    const res = await fetch(`${API_BASE}/api/admin/menu?${qs.toString()}`, {
      headers: tokenRes.headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        items: [],
        error: data?.error || "Failed to load pizzas",
      };
    }

    const body = (await res.json()) as { items: MenuItem[] };
    return { items: body.items ?? [], error: null };
  } catch (err) {
    return {
      items: [],
      error: err instanceof Error ? err.message : "Failed to load pizzas",
    };
  }
}

export default async function AdminPizzasPage({
  searchParams,
}: AdminPizzasPageProps) {
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : "all";
  const menuStatus = VALID_STATUSES.has(rawStatus) ? rawStatus : "all";
  const search = typeof params.search === "string" ? params.search : "";

  const tokenRes = await getServerHeaders();
  if (!tokenRes.token) redirect("/login?callbackUrl=/dashboard/admin/pizzas");

  const { items, error } = await getAdminPizzas(menuStatus, search, tokenRes);

  return (
    <AdminShell title="All Pizzas">
      <AdminPizzasClient
        initialItems={items}
        initialStatus={menuStatus}
        initialSearch={search}
        initialError={error}
      />
    </AdminShell>
  );
}
