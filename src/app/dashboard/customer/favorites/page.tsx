import type { Metadata } from "next";
import { cookies } from "next/headers";
import DashboardShell from "@/components/DashboardShell";
import FavoritesClient from "@/components/FavoritesClient";
import type { MenuItem } from "@/lib/api";

export const metadata: Metadata = {
  title: "My Favorites",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getFavorites(): Promise<{
  items: MenuItem[];
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/favorites`, {
      headers: {
        Cookie: cookieStore.toString(),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        items: [],
        error: data?.error || "Failed to load favorites",
      };
    }

    const body = (await res.json()) as { items: MenuItem[] };
    return { items: body.items ?? [], error: null };
  } catch (err) {
    return {
      items: [],
      error: err instanceof Error ? err.message : "Failed to load favorites",
    };
  }
}

export default async function FavoritesPage() {
  const { items, error } = await getFavorites();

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