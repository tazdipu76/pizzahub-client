"use client";

import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import PendingPizzaRows from "@/components/admin/PendingPizzaRows";
import { apiFetch, type MenuItem } from "@/lib/api";

export default function AdminApprovalsPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const mi = await apiFetch<{ items: MenuItem[] }>(
        "/api/admin/menu?status=pending",
      );
      setItems(mi.items);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load pending pizzas",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminShell title="Pizza Approvals">
      {loading ? (
        <p className="text-muted-foreground">Loading pending pizzas…</p>
      ) : error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : !items.length ? (
        <div className="rounded-[24px] border bg-card px-6 py-10 text-center text-muted-foreground">
          No pending pizzas awaiting approval.
        </div>
      ) : (
        <PendingPizzaRows items={items} onChanged={load} />
      )}
    </AdminShell>
  );
}
