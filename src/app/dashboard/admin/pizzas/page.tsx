import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminShell from "@/components/AdminShell";
import type { MenuItem } from "@/lib/api";
import AdminPizzasClient from "@/components/admin/AdminPizzasClient";

export const metadata: Metadata = {
  title: "All Pizzas",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

interface AdminPizzasPageProps {
  searchParams: Promise<{ status?: string | string[] }>;
}

const VALID_STATUSES = new Set(["all", "pending", "approved", "rejected"]);

async function getAdminPizzas(status: string): Promise<{
  items: MenuItem[];
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/admin/menu?status=${status}`, {
      headers: { Cookie: cookieStore.toString() },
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
  const rawStatus =
    typeof params.status === "string" ? params.status : "all";
  const menuStatus = VALID_STATUSES.has(rawStatus) ? rawStatus : "all";

  const { items, error } = await getAdminPizzas(menuStatus);

  return (
    <AdminShell title="All Pizzas">
      <AdminPizzasClient
        initialItems={items}
        initialStatus={menuStatus}
        initialError={error}
      />
    </AdminShell>
  );
}