"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, {
  StatCard,
  StatusBadge,
} from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, type MenuItem } from "@/lib/api";

interface AdminUser {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  subscriptionPlan?: string;
  isBlocked?: boolean;
  image?: string;
}
interface Transaction {
  _id: string;
  vendorId?: string;
  amount?: number;
  currency?: string;
  status?: string;
  createdAt?: string;
  plan?: string;
}
interface Overview {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  totalTransactions: number;
}

export default function AdminDashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [menuStatus, setMenuStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (userSearch.trim()) qs.set("search", userSearch.trim());
      if (roleFilter !== "all") qs.set("role", roleFilter);
      const [ov, us, mi, tx] = await Promise.all([
        apiFetch<Overview>("/api/admin/overview"),
        apiFetch<{ users: AdminUser[] }>(
          `/api/users/admin/list?${qs.toString()}`,
        ),
        apiFetch<{ items: MenuItem[] }>(`/api/admin/menu?status=${menuStatus}`),
        apiFetch<{ transactions: Transaction[] }>("/api/admin/transactions"),
      ]);
      setOverview(ov);
      setUsers(us.users);
      setItems(mi.items);
      setTransactions(tx.transactions);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load admin data",
      );
    } finally {
      setLoading(false);
    }
  }, [userSearch, roleFilter, menuStatus]);

  useEffect(() => {
    void load();
  }, [load]);

  const setMenuStatusAction = async (
    id: string,
    patch: { status?: string; isActive?: boolean },
  ) => {
    try {
      await apiFetch(`/api/admin/menu/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      toast.success("Menu item updated");
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Delete this menu item permanently?")) return;
    try {
      await apiFetch(`/api/admin/menu/${id}`, { method: "DELETE" });
      toast.success("Menu item deleted");
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const toggleBlock = async (user: AdminUser) => {
    try {
      await apiFetch(`/api/users/admin/${user._id}/block`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBlocked: !user.isBlocked }),
      });
      toast.success(user.isBlocked ? "User unblocked" : "User blocked");
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <DashboardShell
      title="Admin Dashboard"
      subtitle="Platform users, menu approvals and transactions."
      links={[
        { href: "/dashboard/admin", label: "Overview" },
        { href: "/profile", label: "Profile Settings" },
      ]}
    >
      {loading && !overview ? (
        <p className="text-muted-foreground">Loading admin data…</p>
      ) : error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        overview && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Total Users" value={overview.totalUsers} />
            <StatCard label="Vendors" value={overview.totalVendors} />
            <StatCard label="Customers" value={overview.totalCustomers} />
            <StatCard label="Menu Items" value={overview.totalMenuItems} />
            <StatCard
              label="Pending Items"
              value={overview.pendingMenuItems}
              hint="Awaiting your review below"
            />
            <StatCard label="Transactions" value={overview.totalTransactions} />
          </div>
        )
      )}

      <section className="mt-10">
        <h2 className="text-lg font-bold">Manage Users</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Input
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Search name or email…"
            className="max-w-xs"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-10 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All roles</option>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="mt-3 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">
                    {u.role || "customer"}
                  </td>
                  <td className="px-4 py-3 capitalize">
                    {u.subscriptionPlan || "free"}
                  </td>
                  <td className="px-4 py-3">
                    {u.isBlocked ? (
                      <span className="font-semibold text-destructive">
                        Blocked
                      </span>
                    ) : (
                      "Active"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void toggleBlock(u)}
                    >
                      {u.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Review Menu Items</h2>
          <select
            value={menuStatus}
            onChange={(e) => setMenuStatus(e.target.value)}
            className="h-10 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="mt-3 space-y-3">
          {!items.length && (
            <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
              No menu items in this view.
            </p>
          )}
          {items.map((item) => (
            <article
              key={item._id}
              className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.images?.[0]}
                alt=""
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{item.itemName}</p>
                <p className="text-sm text-muted-foreground">
                  {item.category} • {item.location} • $
                  {Number(item.price).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Vendor:{" "}
                  {item.vendorName ||
                    item.vendor?.businessName ||
                    item.vendor?.name ||
                    item.vendorId}
                </p>
              </div>
              <StatusBadge status={item.status} />
              <div className="flex flex-wrap gap-1.5">
                <Button
                  size="sm"
                  onClick={() =>
                    void setMenuStatusAction(item._id, { status: "approved" })
                  }
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void setMenuStatusAction(item._id, { status: "rejected" })
                  }
                >
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void setMenuStatusAction(item._id, {
                      isActive: item.isActive === false,
                    })
                  }
                >
                  {item.isActive === false ? "Publish" : "Unpublish"}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => void deleteItem(item._id)}
                >
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Transactions</h2>
        <p className="text-sm text-muted-foreground">
          Read-only — payment records can only be created by verified Stripe
          webhooks.
        </p>
        <div className="mt-3 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {!transactions.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-muted-foreground"
                  >
                    No transactions yet.
                  </td>
                </tr>
              )}
              {transactions.map((tx) => (
                <tr key={tx._id} className="border-b last:border-0">
                  <td className="px-4 py-3">{tx.vendorId}</td>
                  <td className="px-4 py-3 capitalize">
                    {tx.plan || "premium"}
                  </td>
                  <td className="px-4 py-3">
                    {tx.amount != null
                      ? `${tx.currency || "usd"} ${Number(tx.amount).toFixed(2)}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={tx.status || "pending"} />
                  </td>
                  <td className="px-4 py-3">
                    {tx.createdAt
                      ? new Date(tx.createdAt).toLocaleString()
                      : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}
