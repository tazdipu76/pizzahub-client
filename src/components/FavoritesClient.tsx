"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import MenuCard from "@/components/MenuCard";
import { Button } from "@/components/ui/button";
import { apiFetch, type MenuItem } from "@/lib/api";

interface FavoritesClientProps {
  initialItems: MenuItem[];
  initialError?: string | null;
}

export default function FavoritesClient({
  initialItems,
  initialError = null,
}: FavoritesClientProps) {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const remove = async (id: string) => {
    setRemovingId(id);
    try {
      await apiFetch(`/api/favorites/${id}`, { method: "POST" });
      setItems((prev) => prev.filter((item) => item._id !== id));
      toast.success("Removed from favorites");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <>
      {initialError ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {initialError}
        </p>
      ) : !items.length ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 sm:p-6 text-center">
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
                disabled={removingId === item._id}
                onClick={() => void remove(item._id)}
              >
                {removingId === item._id ? "Removing…" : "Remove"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
