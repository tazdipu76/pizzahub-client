import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import VendorOrdersClient from "@/components/VendorOrdersClient";
import type { Order } from "@/lib/api";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Customer Orders",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getVendorOrders(): Promise<{
  orders: Order[];
  error: string | null;
  token: string | null;
}> {
  const tokenRes = await getServerHeaders();
  if (!tokenRes.token) return { orders: [], error: null, token: null };

  try {
    const res = await fetch(`${API_BASE}/api/vendor/orders`, {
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
      token: tokenRes.token,
    };
  }
}

export default async function VendorOrdersPage() {
  const { orders, error, token } = await getVendorOrders();

  if (!token) redirect("/login?callbackUrl=/dashboard/vendor/orders");

  return (
    <DashboardShell
      title="Customer Orders"
      subtitle="Accept or reject pending orders — each order can be decided once."
      links={[
        { href: "/dashboard/vendor", label: "Overview & My Menu" },
        { href: "/dashboard/vendor/menu/new", label: "Add Menu Item" },
        { href: "/dashboard/vendor/orders", label: "Customer Orders" },
        { href: "/dashboard/vendor/subscription", label: "Subscription" },
        { href: "/dashboard/vendor/subscription", label: "Subscription" },
        { href: "/profile", label: "Profile Settings" },
      ]}
    >
      <VendorOrdersClient initialOrders={orders} initialError={error} />
    </DashboardShell>
  );
}
