"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { StatCard, StatusBadge } from "@/components/DashboardShell";
import SimpleBarChart from "@/components/SimpleBarChart";
import { Button } from "@/components/ui/button";
import { apiFetch, FALLBACK_IMAGE, type Order } from "@/lib/api";

export interface OrderCounts {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
}

interface CustomerDashboardClientProps {
  initialOrders: Order[];
  initialCounts: OrderCounts;
  initialError?: string | null;
}

export default function CustomerDashboardClient({
  initialOrders,
  initialCounts,
  initialError = null,
}: CustomerDashboardClientProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [counts, setCounts] = useState<OrderCounts>(initialCounts);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const cancel = async (id: string) => {
    setCancellingId(id);
    try {
      await apiFetch(`/api/orders/${id}/cancel`, { method: "PATCH" });
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status: "cancelled" } : o)),
      );
      setCounts((prev) => ({
        ...prev,
        pending: Math.max(0, prev.pending - 1),
        cancelled: prev.cancelled + 1,
      }));
      toast.success("Order cancelled");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={counts.total} />
        <StatCard label="Pending" value={counts.pending} />
        <StatCard label="Accepted" value={counts.accepted} />
        <StatCard label="Rejected" value={counts.rejected} />
      </div>

      <div className="mt-6">
        <SimpleBarChart
          title="My orders by status"
          data={[
            { label: "Pending", value: counts.pending },
            { label: "Accepted", value: counts.accepted },
            { label: "Rejected", value: counts.rejected },
            { label: "Cancelled", value: counts.cancelled },
          ]}
        />
      </div>

      <h2 className="mt-8 text-lg font-bold">My Orders</h2>
      {initialError ? (
        <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {initialError}
        </p>
      ) : !orders.length ? (
        <div className="mt-3 rounded-2xl border border-dashed bg-card p-10 sm:p-6 text-center">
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
                className="h-16 w-16 rounded-xl object-cover sm:shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold truncate">{o.itemName}</p>
                <p className="text-sm text-muted-foreground break-words">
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
                <p className="mt-1 text-xs text-muted-foreground break-words">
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
              <div className="flex items-center gap-2 sm:ml-auto">
                <StatusBadge status={o.status} />
                {o.status === "pending" && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={cancellingId === o._id}
                    onClick={() => void cancel(o._id)}
                  >
                    {cancellingId === o._id ? "Cancelling…" : "Cancel Order"}
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
