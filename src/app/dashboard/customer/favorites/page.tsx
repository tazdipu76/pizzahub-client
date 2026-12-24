import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import FavoritesClient from "@/components/FavoritesClient";
import type { MenuItem } from "@/lib/api";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "My Favorites",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getFavorites(): Promise<{
  items: MenuItem[];
  error: string | null;
  token: string | null;
}> {
  try {
    const tokenRes = await getServerHeaders();
    if (!tokenRes.token) return { items: [], error: null, token: null };

    const res = await fetch(`${API_BASE}/api/favorites`, {
      headers: tokenRes.headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        items: [],
        error: data?.error || "Failed to load favorites",
        token: tokenRes.token,
      };
    }

    const body = (await res.json()) as { items: MenuItem[] };
    return { items: body.items ?? [], error: null, token: tokenRes.token };
  } catch (err) {
    return {
      items: [],
      error: err instanceof Error ? err.message : "Failed to load favorites",
      token: null,
    };
  }
}

export default async function FavoritesPage() {
  const { items, error, token } = await getFavorites();

  if (!token) redirect("/login?callbackUrl=/dashboard/customer/favorites");

  return (
    <DashboardShell
      title="My Favorites"
      subtitle="Pizzas you saved for later."
      links={[
        { href: "/dashboard/customer", label: "Overview & My Orders" },
        { href: "/dashboard/customer/favorites", label: "My Favorites" },
        { href: "/menu", label: "Browse Menu" },
        { href: "/profile", label: "Profile Settings" },
      ]}
    >
      <FavoritesClient initialItems={items} initialError={error} />
    </DashboardShell>
  );
}
