"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { StatusBadge } from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { apiFetch, type Order } from "@/lib/api";

interface VendorOrdersClientProps {
  initialOrders: Order[];
  initialError?: string | null;
}

export default function VendorOrdersClient({
  initialOrders,
  initialError = null,
}: VendorOrdersClientProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const decide = async (id: string, status: "accepted" | "rejected") => {
    setUpdatingId(id);
    try {
      await apiFetch(`/api/vendor/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status } : o)),
      );
      toast.success(`Order ${status}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update order",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (initialError) {
    return (
      <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
        {initialError}
      </p>
    );
  }

  if (!orders.length) {
    return (
      <p className="rounded-2xl border border-dashed bg-card p-10 text-center text-muted-foreground">
        No orders yet.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      {/* Desktop: full table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Delivery</th>
              <th className="px-4 py-3">Address / Note</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <p className="font-semibold">{o.customerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {o.customerEmail}
                  </p>
                </td>
                <td className="px-4 py-3">
                  {o.itemName}
                  <p className="text-xs text-muted-foreground">
                    ${Number(o.unitPrice || 0).toFixed(2)}
                  </p>
                </td>
                <td className="px-4 py-3">{o.deliveryDate}</td>
                <td className="px-4 py-3">
                  {o.deliveryAddress}
                  {o.message && (
                    <p className="text-xs text-muted-foreground">
                      “{o.message}”
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.status} />
                </td>
                <td className="px-4 py-3">
                  {o.status === "pending" ? (
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        disabled={updatingId === o._id}
                        onClick={() => void decide(o._id, "accepted")}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={updatingId === o._id}
                        onClick={() => void decide(o._id, "rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Decided
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: order cards */}
      <div className="grid gap-3 md:hidden">
        {orders.map((o) => (
          <article key={o._id} className="border rounded-2xl bg-card p-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="min-w-0">
                <p className="font-semibold">{o.customerName}</p>
                <p className="text-xs text-muted-foreground">
                  {o.customerEmail}
                </p>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>
                {o.itemName} · ${Number(o.unitPrice || 0).toFixed(2)}
              </p>
              <p>Delivery {o.deliveryDate}</p>
              <p className="break-words">{o.deliveryAddress}</p>
              {o.message && <p className="break-words">“{o.message}”</p>}
            </div>
            {o.status === "pending" ? (
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  disabled={updatingId === o._id}
                  onClick={() => void decide(o._id, "accepted")}
                >
                  {updatingId === o._id ? "Accepting…" : "Accept"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  disabled={updatingId === o._id}
                  onClick={() => void decide(o._id, "rejected")}
                >
                  {updatingId === o._id ? "Rejecting…" : "Reject"}
                </Button>
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">Decided</p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
