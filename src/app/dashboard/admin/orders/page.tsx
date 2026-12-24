import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import { StatusBadge } from "@/components/DashboardShell";
import type { Order } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "All Orders",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getAdminOrders(): Promise<{
  orders: Order[];
  error: string | null;
  token: string | null;
}> {
  try {
    const tokenRes = await getServerHeaders();
    if (!tokenRes.token) return { orders: [], error: null, token: null };

    const res = await fetch(`${API_BASE}/api/admin/orders`, {
      headers: tokenRes.headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        orders: [],
        error: data?.error || "Failed to load orders",
        token: tokenRes.token,
      };
    }

    const body = (await res.json()) as { orders: Order[] };
    return { orders: body.orders ?? [], error: null, token: tokenRes.token };
  } catch (err) {
    return {
      orders: [],
      error: err instanceof Error ? err.message : "Failed to load orders",
      token: null,
    };
  }
}

export default async function AdminOrdersPage() {
  const { orders, error, token } = await getAdminOrders();

  if (!token) redirect("/login?callbackUrl=/dashboard/admin/orders");

  return (
    <AdminShell title="All Orders">
      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-[24px] border bg-card md:block">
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
          <div className="grid gap-3 md:hidden">
            {!orders.length ? (
              <p className="rounded-[24px] border bg-card px-5 py-8 text-center text-muted-foreground">
                No orders yet.
              </p>
            ) : (
              orders.map((o) => (
                <article
                  key={o._id}
                  className="rounded-[24px] border bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 font-bold">{o.itemName || "Pizza"}</p>
                    <StatusBadge status={o.status} />
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {o.customerName || "Customer"}
                    {o.customerEmail ? ` · ${o.customerEmail}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {o.unitPrice != null
                      ? `$${Number(o.unitPrice).toFixed(2)}`
                      : "—"}
                    {" · Delivery "}
                    {o.deliveryDate || "—"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatAdminDate(o.createdAt)}
                  </p>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </AdminShell>
  );
}
