"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, {
  StatCard,
  StatusBadge,
} from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { apiFetch, type MenuItem } from "@/lib/api";

interface Stats {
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

function VendorInner() {
  const searchParams = useSearchParams();
  const [stats, setStats] = useState<Stats | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [upgrading, setUpgrading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [s, m] = await Promise.all([
        apiFetch<Stats>("/api/vendor/stats"),
        apiFetch<{ items: MenuItem[] }>("/api/vendor/menu"),
      ]);
      setStats(s);
      setItems(m.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load vendor dashboard",
      );
    } finally {
      setLoading(false);
    }
  };

  // After returning from Stripe Checkout, the session ID is verified
  // server-side (backend re-fetches it from Stripe) — Premium is only shown
  // once the backend confirms, and stats are refreshed from the server.
  const verifyReturnedSession = async (sessionId: string) => {
    setVerifying(true);
    try {
      await apiFetch("/api/vendor/subscription/verify-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      toast.success("Payment confirmed — Lifetime Premium activated.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? `${err.message} Premium was not activated.`
          : "Payment could not be verified. Premium was not activated.",
      );
    } finally {
      setVerifying(false);
      try {
        setStats(await apiFetch<Stats>("/api/vendor/stats"));
      } catch {
        // Stats refresh is best-effort; the next page load will resync.
      }
      // Drop session_id/subscription params so a refresh cannot re-verify.
      window.history.replaceState(null, "", "/dashboard/vendor");
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: dashboard loads once on mount
  useEffect(() => {
    void load();
    if (searchParams.get("subscription") === "success") {
      const sessionId = searchParams.get("session_id");
      if (sessionId) {
        void verifyReturnedSession(sessionId);
      } else {
        toast(
          "Returned from Stripe without a session ID — payment not verified.",
        );
        window.history.replaceState(null, "", "/dashboard/vendor");
      }
    }
    if (searchParams.get("subscription") === "cancelled")
      toast("Checkout cancelled — no charge made.");
    if (searchParams.get("premiumRequired") === "1")
      toast.error("Premium is required to add pizzas.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this menu item?")) return;
    try {
      await apiFetch(`/api/vendor/menu/${id}`, { method: "DELETE" });
      toast.success("Menu item deleted");
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  // Free vendors cannot add pizzas at all — the Add Menu Item entry is only
  // offered to Premium vendors (backend also rejects creation with 403).
  const links = [
    { href: "/dashboard/vendor", label: "Overview & My Menu" },
    ...(stats?.isPremium
      ? [{ href: "/dashboard/vendor/menu/new", label: "Add Menu Item" }]
      : []),
    { href: "/dashboard/vendor/orders", label: "Customer Orders" },
    { href: "/profile", label: "Profile Settings" },
  ];

  if (loading)
    return (
      <DashboardShell title="Vendor Dashboard" links={links}>
        <p className="text-muted-foreground">Loading…</p>
      </DashboardShell>
    );
  if (error)
    return (
      <DashboardShell title="Vendor Dashboard" links={links}>
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      </DashboardShell>
    );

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
          value={stats?.activeItems ?? 0}
          hint={
            stats?.isPremium
              ? "No creation limit"
              : "Premium required to add pizzas"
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
              ? "Lifetime Premium — no expiration"
              : stats?.subscriptionExpiresAt
                ? `Expires ${new Date(stats.subscriptionExpiresAt).toLocaleDateString()}`
                : undefined
          }
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-5">
        <div className="flex-1">
          <p className="font-bold">
            {stats?.isPremium
              ? "Lifetime Premium active — no expiration"
              : "Free plan — Premium required to add pizzas"}
          </p>
          <p className="text-sm text-muted-foreground">
            {stats?.isPremium
              ? "You can add pizzas without any creation limit."
              : "Upgrade to Lifetime Premium with a one-time payment to start adding pizzas."}
          </p>
        </div>
        {verifying && (
          <p className="text-sm text-muted-foreground">
            Verifying your payment with Stripe…
          </p>
        )}
        {!stats?.isPremium && (
          <Button onClick={upgrade} disabled={upgrading || verifying}>
            {upgrading
              ? "Opening Stripe…"
              : "Upgrade to Lifetime Premium (one-time payment)"}
          </Button>
        )}
        {stats?.isPremium ? (
          <Link
            href="/dashboard/vendor/menu/new"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            + Add Menu Item
          </Link>
        ) : (
          <p className="text-sm text-muted-foreground">
            Premium is required to add pizzas.
          </p>
        )}
      </div>

      <h2 className="mt-8 text-lg font-bold">My Menu Items</h2>
      {!items.length ? (
        <p className="mt-3 rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
          {stats?.isPremium
            ? "No menu items yet. Add your first pizza to get started."
            : "No menu items yet. Upgrade to Lifetime Premium to add your first pizza."}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-2xl border bg-card">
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
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-semibold">{item.itemName}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{item.category}</td>
                  <td className="px-4 py-3">
                    ${Number(item.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3">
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
      )}
    </DashboardShell>
  );
}

export default function VendorDashboard() {
  return (
    <Suspense
      fallback={
        <p className="p-10 text-muted-foreground">Loading vendor dashboard…</p>
      }
    >
      <VendorInner />
    </Suspense>
  );
}
