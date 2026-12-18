"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, {
  StatCard,
  StatusBadge,
} from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { apiFetch, FALLBACK_IMAGE, type Order } from "@/lib/api";

export default function CustomerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const body = await apiFetch<{ orders: Order[]; counts: typeof counts }>(
        "/api/orders/my",
      );
      setOrders(body.orders);
      setCounts(body.counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: dashboard data loads once on mount
  useEffect(() => {
    void load();
  }, []);

  const cancel = async (id: string) => {
    try {
      await apiFetch(`/api/orders/${id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled");
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel");
    }
  };

  return (
    <DashboardShell
      title="Customer Dashboard"
      subtitle="Track and manage your pizza orders."
      links={[
        { href: "/dashboard/customer", label: "Overview & My Orders" },
        { href: "/dashboard/customer/favorites", label: "My Favorites" },
        { href: "/menu", label: "Browse Menu" },
        { href: "/profile", label: "Profile Settings" },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={counts.total} />
        <StatCard label="Pending" value={counts.pending} />
        <StatCard label="Accepted" value={counts.accepted} />
        <StatCard label="Rejected" value={counts.rejected} />
      </div>

      <h2 className="mt-8 text-lg font-bold">My Orders</h2>
      {loading ? (
        <p className="mt-3 text-muted-foreground">Loading your orders…</p>
      ) : error ? (
        <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : !orders.length ? (
        <div className="mt-3 rounded-2xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold">No orders yet</p>
          <Link
            href="/menu"
            className="mt-2 inline-block font-semibold text-primary underline"
          >
            Browse pizzas to order
          </Link>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {orders.map((o) => (
            <article
              key={o._id}
              className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={o.itemImage || FALLBACK_IMAGE}
                alt=""
                className="h-16 w-16 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{o.itemName}</p>
                <p className="text-sm text-muted-foreground">
                  Delivery {o.deliveryDate} • {o.deliveryAddress}
                  {o.message ? ` • “${o.message}”` : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  Requested{" "}
                  {o.createdAt
                    ? new Date(o.createdAt).toLocaleDateString()
                    : ""}
                </p>
                {/* Order status timeline */}
                <p className="mt-1 text-xs text-muted-foreground">
                  Placed → Pending vendor decision
                  {o.status === "accepted"
                    ? " → Accepted ✓"
                    : o.status === "rejected"
                      ? " → Rejected"
                      : o.status === "cancelled"
                        ? " → Cancelled"
                        : "…"}
                </p>
              </div>
              <StatusBadge status={o.status} />
              {o.status === "pending" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void cancel(o._id)}
                >
                  Cancel Order
                </Button>
              )}
            </article>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
