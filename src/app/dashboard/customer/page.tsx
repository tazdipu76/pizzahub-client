import type { Metadata } from "next";
import { cookies } from "next/headers";
import CustomerDashboardClient, {
  type OrderCounts,
} from "@/components/CustomerDashboardClient";
import DashboardShell from "@/components/DashboardShell";
import type { Order } from "@/lib/api";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

const EMPTY_COUNTS: OrderCounts = {
  total: 0,
  pending: 0,
  accepted: 0,
  rejected: 0,
  cancelled: 0,
};

async function getMyOrders(): Promise<{
  orders: Order[];
  counts: OrderCounts;
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/orders/my`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        orders: [],
        counts: EMPTY_COUNTS,
        error: data?.error || "Failed to load orders",
      };
    }

    const body = (await res.json()) as {
      orders: Order[];
      counts: OrderCounts;
    };
    return {
      orders: body.orders ?? [],
      counts: body.counts ?? EMPTY_COUNTS,
      error: null,
    };
  } catch (err) {
    return {
      orders: [],
      counts: EMPTY_COUNTS,
      error: err instanceof Error ? err.message : "Failed to load orders",
    };
  }
}

export default async function CustomerDashboardPage() {
  const { orders, counts, error } = await getMyOrders();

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
      <CustomerDashboardClient
        initialOrders={orders}
        initialCounts={counts}
        initialError={error}
      />
    </DashboardShell>
  );
}