import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import AdminApprovalsClient from "@/components/admin/AdminApprovalsClient";
import type { MenuItem } from "@/lib/api";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Pizza Approvals",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getPendingPizzas(): Promise<{
  items: MenuItem[];
  error: string | null;
  token: string | null;
}> {
  try {
    const tokenRes = await getServerHeaders();
    if (!tokenRes.token) return { items: [], error: null, token: null };

    const res = await fetch(`${API_BASE}/api/admin/menu?status=pending`, {
      headers: tokenRes.headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        items: [],
        error: data?.error || "Failed to load pending pizzas",
        token: tokenRes.token,
      };
    }

    const body = (await res.json()) as { items: MenuItem[] };
    return { items: body.items ?? [], error: null, token: tokenRes.token };
  } catch (err) {
    return {
      items: [],
      error:
        err instanceof Error ? err.message : "Failed to load pending pizzas",
      token: null,
    };
  }
}

export default async function AdminApprovalsPage() {
  const { items, error, token } = await getPendingPizzas();

  if (!token) redirect("/login?callbackUrl=/dashboard/admin/approvals");

  return (
    <AdminShell title="Pizza Approvals">
      <AdminApprovalsClient initialItems={items} initialError={error} />
    </AdminShell>
  );
}
