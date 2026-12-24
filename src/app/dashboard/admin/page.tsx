"use client";

import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import PendingPizzaRows from "@/components/admin/PendingPizzaRows";
import { StatCard } from "@/components/DashboardShell";
import SimpleBarChart from "@/components/SimpleBarChart";
import { apiFetch, type MenuItem } from "@/lib/api";

interface Overview {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalAdmins?: number;
  totalPremiumVendors: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalTransactions: number;
}

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [pending, setPending] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [ov, mi] = await Promise.all([
        apiFetch<Overview>("/api/admin/overview"),
        apiFetch<{ items: MenuItem[] }>("/api/admin/menu?status=pending"),
      ]);
      setOverview(ov);
      setPending(mi.items);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load admin data",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminShell title="Overview">
      {loading && !overview ? (
        <p className="text-muted-foreground">Loading admin data…</p>
      ) : error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        overview && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total users"
                value={overview.totalUsers}
                hint={`${overview.totalVendors} vendors · ${overview.totalCustomers} customers`}
              />
              <StatCard
                label="Premium vendors"
                value={overview.totalPremiumVendors}
              />
              <StatCard
                label="Pizzas"
                value={overview.totalMenuItems}
                hint={`${overview.pendingMenuItems} pending approval`}
              />
              <StatCard
                label="Orders"
                value={overview.totalOrders}
                hint={`Pending ${overview.pendingOrders} · Completed ${overview.completedOrders}`}
              />
              <StatCard label="Admins" value={overview.totalAdmins ?? 0} />
              <StatCard
                label="Transactions"
                value={overview.totalTransactions}
                hint="Verified Stripe payments"
              />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <SimpleBarChart
                title="Users by role"
                data={[
                  { label: "Customers", value: overview.totalCustomers },
                  { label: "Vendors", value: overview.totalVendors },
                  {
                    label: "Premium vendors",
                    value: overview.totalPremiumVendors,
                  },
                  { label: "Admins", value: overview.totalAdmins ?? 0 },
                ]}
              />
              <SimpleBarChart
                title="Orders & menu"
                data={[
                  { label: "Total orders", value: overview.totalOrders },
                  { label: "Pending orders", value: overview.pendingOrders },
                  { label: "Accepted orders", value: overview.completedOrders },
                  { label: "Menu items", value: overview.totalMenuItems },
                  {
                    label: "Pending approval",
                    value: overview.pendingMenuItems,
                  },
                ]}
              />
            </div>

            <h2 className="mt-10 text-xl font-bold">Pending pizza approvals</h2>
            {!pending.length ? (
              <div className="mt-4 rounded-[24px] border bg-card px-6 py-10 text-center text-muted-foreground">
                No pending pizzas. New submissions will appear here.
              </div>
            ) : (
              <div className="mt-4">
                <PendingPizzaRows items={pending} onChanged={load} />
              </div>
            )}
          </>
        )
      )}
    </AdminShell>
  );
}
