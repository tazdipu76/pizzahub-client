import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminShell from "@/components/AdminShell";
import { formatAdminDate } from "@/components/admin/PendingPizzaRows";
import { StatusBadge } from "@/components/DashboardShell";
import type { Order } from "@/lib/api";

export const metadata: Metadata = {
  title: "All Orders",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getAdminOrders(): Promise<{
  orders: Order[];
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/admin/orders`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        orders: [],
        error: data?.error || "Failed to load orders",
      };
    }

    const body = (await res.json()) as { orders: Order[] };
    return { orders: body.orders ?? [], error: null };
  } catch (err) {
    return {
      orders: [],
      error: err instanceof Error ? err.message : "Failed to load orders",
    };
  }
}

export default async function AdminOrdersPage() {
  const { orders, error } = await getAdminOrders();

  return (
    <AdminShell title="All Orders">
      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[24px] border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b text-[11px] font-bold tracking-widest text-muted-foreground">
                <th className="px-5 py-3">ITEM</th>
                <th className="px-5 py-3">CUSTOMER</th>
                <th className="px-5 py-3">AMOUNT</th>
                <th className="px-5 py-3">STATUS</th>
                <th className="px-5 py-3">DELIVERY</th>
              </tr>
            </thead>
            <tbody>
              {!orders.length ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-muted-foreground"
                  >
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id} className="border-b last:border-b-0">
                    <td className="px-5 py-4">
                      <p className="font-bold">{o.itemName || "Pizza"}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatAdminDate(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p>{o.customerName || "Customer"}</p>
                      <p className="text-xs text-muted-foreground">
                        {o.customerEmail || ""}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      {o.unitPrice != null
                        ? `$${Number(o.unitPrice).toFixed(2)}`
                        : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-5 py-4">{o.deliveryDate || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
