import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminShell from "@/components/AdminShell";
import type { MenuItem } from "@/lib/api";
import AdminApprovalsClient from "@/components/admin/AdminApprovalsClient";

export const metadata: Metadata = {
  title: "Pizza Approvals",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getPendingPizzas(): Promise<{
  items: MenuItem[];
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/admin/menu?status=pending`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        items: [],
        error: data?.error || "Failed to load pending pizzas",
      };
    }

    const body = (await res.json()) as { items: MenuItem[] };
    return { items: body.items ?? [], error: null };
  } catch (err) {
    return {
      items: [],
      error:
        err instanceof Error ? err.message : "Failed to load pending pizzas",
    };
  }
}

export default async function AdminApprovalsPage() {
  const { items, error } = await getPendingPizzas();

  return (
    <AdminShell title="Pizza Approvals">
      <AdminApprovalsClient initialItems={items} initialError={error} />
    </AdminShell>
  );
}