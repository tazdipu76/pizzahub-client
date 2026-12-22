import type { Metadata } from "next";
import { cookies } from "next/headers";
import DashboardShell from "@/components/DashboardShell";
import VendorOrdersClient from "@/components/VendorOrdersClient";
import type { Order } from "@/lib/api";

export const metadata: Metadata = {
  title: "Customer Orders",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getVendorOrders(): Promise<{
  orders: Order[];
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/vendor/orders`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { orders: [], error: data?.error || "Failed to load orders" };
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

export default async function VendorOrdersPage() {
  const { orders, error } = await getVendorOrders();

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
      <VendorOrdersClient initialOrders={orders} initialError={error} />
    </DashboardShell>
  );
}