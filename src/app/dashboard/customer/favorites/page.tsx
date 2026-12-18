"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import MenuCard from "@/components/MenuCard";
import { Button } from "@/components/ui/button";
import { apiFetch, type MenuItem } from "@/lib/api";

export default function FavoritesPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const body = await apiFetch<{ items: MenuItem[] }>("/api/favorites");
      setItems(body.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load favorites");
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: favorites load once on mount
  useEffect(() => {
    void load();
  }, []);

  const remove = async (id: string) => {
    try {
      await apiFetch(`/api/favorites/${id}`, { method: "POST" });
      toast.success("Removed from favorites");
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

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
      {loading ? (
        <p className="text-muted-foreground">Loading favorites…</p>
      ) : error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : !items.length ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold">No favorites yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Tap “Save to favorites” on any pizza detail page.
          </p>
          <Link
            href="/menu"
            className="mt-2 inline-block font-semibold text-primary underline"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div key={item._id}>
              <MenuCard item={item} />
              <Button
                variant="outline"
                className="mt-2 w-full"
                onClick={() => void remove(item._id)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
