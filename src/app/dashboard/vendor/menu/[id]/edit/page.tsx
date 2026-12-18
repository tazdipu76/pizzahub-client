"use client";

import { use, useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import VendorMenuForm from "@/components/VendorMenuForm";
import { apiFetch, type MenuItem } from "@/lib/api";

const links = [
  { href: "/dashboard/vendor", label: "Overview & My Menu" },
  { href: "/dashboard/vendor/menu/new", label: "Add Menu Item" },
  { href: "/dashboard/vendor/orders", label: "Customer Orders" },
  { href: "/profile", label: "Profile Settings" },
];

export default function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [item, setItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ items: MenuItem[] }>("/api/vendor/menu")
      .then((b) => {
        const found = b.items.find((i) => i._id === id);
        if (found) setItem(found);
        else setError("Menu item not found");
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      );
  }, [id]);

  return (
    <DashboardShell
      title="Edit Menu Item"
      subtitle="Material changes to approved items require re-approval."
      links={links}
    >
      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : !item ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : (
        <VendorMenuForm item={item} />
      )}
    </DashboardShell>
  );
}
