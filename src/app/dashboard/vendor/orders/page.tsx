"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, { StatusBadge } from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { apiFetch, type Order } from "@/lib/api";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const body = await apiFetch<{ orders: Order[] }>("/api/vendor/orders");
      setOrders(body.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: orders load once on mount
  useEffect(() => {
    void load();
  }, []);

  const decide = async (id: string, status: "accepted" | "rejected") => {
    try {
      await apiFetch(`/api/vendor/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      toast.success(`Order ${status}`);
      void load();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update order",
      );
    }
  };

  return (
    <DashboardShell
      title="Customer Orders"
      subtitle="Accept or reject pending orders — each order can be decided once."
      links={[
        { href: "/dashboard/vendor", label: "Overview & My Menu" },
        { href: "/dashboard/vendor/menu/new", label: "Add Menu Item" },
        { href: "/dashboard/vendor/orders", label: "Customer Orders" },
        { href: "/profile", label: "Profile Settings" },
      ]}
    >
      {loading ? (
        <p className="text-muted-foreground">Loading orders…</p>
      ) : error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : !orders.length ? (
        <p className="rounded-2xl border border-dashed bg-card p-10 text-center text-muted-foreground">
          No orders yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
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
                          onClick={() => void decide(o._id, "accepted")}
                        >
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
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
      )}
    </DashboardShell>
  );
}
