"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, {
  StatCard,
  StatusBadge,
} from "@/components/DashboardShell";
import SimpleBarChart from "@/components/SimpleBarChart";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiFetch, type MenuItem } from "@/lib/api";

const FREE_PLAN_ACTIVE_LIMIT = 3;

export interface Stats {
  totalItems: number;
  activeItems: number;
  pendingItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  subscriptionPlan: string;
  subscriptionExpiresAt: string | null;
  lifetimePremium: boolean;
  premiumPurchasedAt: string | null;
  isPremium: boolean;
}

interface VendorDashboardClientProps {
  initialStats: Stats | null;
  initialItems: MenuItem[];
  initialError?: string | null;
  premiumRequired?: boolean;
}

export default function VendorDashboardClient({
  initialStats,
  initialItems,
  initialError = null,
  premiumRequired = false,
}: VendorDashboardClientProps) {
  const [stats, setStats] = useState<Stats | null>(initialStats);
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [upgrading, setUpgrading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MenuItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const [s, m] = await Promise.all([
        apiFetch<Stats>("/api/vendor/stats"),
        apiFetch<{ items: MenuItem[] }>("/api/vendor/menu"),
      ]);
      setStats(s);
      setItems(m.items);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to refresh dashboard",
      );
    }
  };

  useEffect(() => {
    if (premiumRequired) {
      toast.error(
        `Free plan is limited to ${FREE_PLAN_ACTIVE_LIMIT} active items. Upgrade to Premium for unlimited pizzas.`,
      );
    }
  }, [premiumRequired]);

  const upgrade = async () => {
    setUpgrading(true);
    try {
      const { url } = await apiFetch<{ url: string }>(
        "/api/vendor/subscription/checkout",
        { method: "POST" },
      );
      if (url) window.location.assign(url);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not start checkout",
      );
    } finally {
      setUpgrading(false);
    }
  };

  const toggleActive = async (item: MenuItem) => {
    try {
      await apiFetch(`/api/vendor/menu/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: item.isActive === false }),
      });
      toast.success("Availability updated");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const remove = (id: string) => {
    setPendingDelete(items.find((i) => i._id === id) ?? null);
  };

  const handleDeleteConfirm = async () => {
    if (!pendingDelete) return;
    const id = pendingDelete._id;
    setDeletingId(id);
    try {
      await apiFetch(`/api/vendor/menu/${id}`, { method: "DELETE" });
      toast.success("Menu item deleted");
      setPendingDelete(null);
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      setPendingDelete(null);
    } finally {
      setDeletingId(null);
    }
  };

  const activeItems = stats?.activeItems ?? 0;
  const canAddItem = Boolean(
    stats?.isPremium || activeItems < FREE_PLAN_ACTIVE_LIMIT,
  );

  const links = [
    { href: "/dashboard/vendor", label: "Overview & My Menu" },
    ...(canAddItem
      ? [{ href: "/dashboard/vendor/menu/new", label: "Add Menu Item" }]
      : []),
    { href: "/dashboard/vendor/orders", label: "Customer Orders" },
    { href: "/dashboard/vendor/subscription", label: "Subscription" },
    { href: "/profile", label: "Profile Settings" },
  ];

  if (initialError) {
    return (
      <DashboardShell title="Vendor Dashboard" links={links}>
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {initialError}
        </p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Vendor Dashboard"
      links={links}
      subtitle="Manage your pizzas, orders and subscription."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Menu Items" value={stats?.totalItems ?? 0} />
        <StatCard
          label="Active Items"
          value={activeItems}
          hint={
            stats?.isPremium
              ? "No creation limit"
              : `${activeItems} / ${FREE_PLAN_ACTIVE_LIMIT} active items on Free plan`
          }
        />
        <StatCard label="Pending Approval" value={stats?.pendingItems ?? 0} />
        <StatCard label="Pending Orders" value={stats?.pendingOrders ?? 0} />
        <StatCard label="Accepted Orders" value={stats?.acceptedOrders ?? 0} />
        <StatCard
          label="Subscription Plan"
          value={stats?.isPremium ? "Premium" : "Free"}
          hint={
            stats?.lifetimePremium
              ? "Legacy Lifetime Premium — no expiration"
              : stats?.subscriptionExpiresAt
                ? `Expires ${new Date(stats.subscriptionExpiresAt).toLocaleDateString()}`
                : undefined
          }
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <SimpleBarChart
          title="Menu items"
          data={[
            { label: "Total", value: stats?.totalItems ?? 0 },
            { label: "Active", value: stats?.activeItems ?? 0 },
            { label: "Pending approval", value: stats?.pendingItems ?? 0 },
          ]}
        />
        <SimpleBarChart
          title="Orders"
          data={[
            { label: "Pending", value: stats?.pendingOrders ?? 0 },
            { label: "Accepted", value: stats?.acceptedOrders ?? 0 },
          ]}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-5 sm:p-6 lg:grid lg:grid-cols-4 lg:gap-4 lg:text-left lg:items-start">
        <div className="flex-1 lg:min-w-0">
          <p className="font-bold">
            {stats?.isPremium
              ? stats?.lifetimePremium
                ? "Legacy Lifetime Premium active — no expiration"
                : `Premium active${stats?.subscriptionExpiresAt ? ` until ${new Date(stats.subscriptionExpiresAt).toLocaleDateString()}` : ""}`
              : `Free plan — ${activeItems} of ${FREE_PLAN_ACTIVE_LIMIT} active items used`}
          </p>
          <p className="text-sm text-muted-foreground">
            {stats?.isPremium
              ? "You can add pizzas without any creation limit."
              : `Free vendors can have up to ${FREE_PLAN_ACTIVE_LIMIT} active pizzas. Upgrade to Premium for unlimited items.`}
          </p>
        </div>
        {!stats?.isPremium && (
          <Button
            onClick={upgrade}
            disabled={upgrading}
            className="w-full sm:w-auto lg:w-auto"
          >
            {upgrading ? "Opening Stripe…" : "Upgrade to Premium"}
          </Button>
        )}
        {canAddItem ? (
          <Link
            href="/dashboard/vendor/menu/new"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 w-full sm:w-auto lg:w-auto"
          >
            + Add Menu Item
          </Link>
        ) : (
          <p className="text-sm text-muted-foreground w-full sm:w-auto lg:w-auto">
            Free plan limit reached ({FREE_PLAN_ACTIVE_LIMIT} active items).
          </p>
        )}
      </div>

      <h2 className="mt-8 text-lg font-bold">My Menu Items</h2>
      {!items.length ? (
        <p className="mt-3 rounded-2xl border border-dashed bg-card p-6 text-center text-muted-foreground sm:p-8">
          {stats?.isPremium
            ? "No menu items yet. Add your first pizza to get started."
            : `No menu items yet. Add up to ${FREE_PLAN_ACTIVE_LIMIT} active pizzas on the Free plan.`}
        </p>
      ) : (
        <>
          {/* Desktop+: table */}
          <div className="mt-3 hidden overflow-x-auto rounded-2xl border bg-card md:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Approval</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.images?.[0]}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">
                            {item.itemName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {item.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[140px] truncate px-4 py-3">
                      {item.category}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      ${Number(item.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {item.isActive === false ? "Inactive" : "Active"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Link
                          href={`/dashboard/vendor/menu/${item._id}/edit`}
                          className="rounded-md border px-2.5 py-1 text-xs font-semibold hover:bg-muted"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => void toggleActive(item)}
                          className="rounded-md border px-2.5 py-1 text-xs font-semibold hover:bg-muted"
                        >
                          {item.isActive === false ? "Activate" : "Deactivate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void remove(item._id)}
                          className="rounded-md border border-destructive/40 px-2.5 py-1 text-xs font-semibold text-destructive hover:bg-destructive/10"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: cards */}
          <div className="mt-3 grid gap-3 md:hidden">
            {items.map((item) => (
              <article
                key={item._id}
                className="rounded-2xl border bg-card p-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.images?.[0]}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.itemName}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.location}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      ${Number(item.price).toFixed(2)}
                      <span className="ml-2 font-normal text-muted-foreground">
                        {item.category}
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {item.isActive === false ? "Inactive" : "Active"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/dashboard/vendor/menu/${item._id}/edit`}
                    className="flex-1 rounded-md border px-2.5 py-2 text-center text-xs font-semibold hover:bg-muted"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => void toggleActive(item)}
                    className="flex-1 rounded-md border px-2.5 py-2 text-xs font-semibold hover:bg-muted"
                  >
                    {item.isActive === false ? "Activate" : "Deactivate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(item._id)}
                    className="flex-1 rounded-md border border-destructive/40 px-2.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Delete confirmation — shadcn Dialog (replaces native confirm()) */}
      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !deletingId) setPendingDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete menu item?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete “
              {pendingDelete?.itemName ?? "this item"}”? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPendingDelete(null)}
              disabled={deletingId !== null}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteConfirm}
              disabled={deletingId !== null}
              className="w-full sm:w-auto"
            >
              {deletingId ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
