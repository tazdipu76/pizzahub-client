import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardShell, {
  StatCard,
  StatusBadge,
} from "@/components/DashboardShell";
import VendorSubscriptionClient from "@/components/VendorSubscriptionClient";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Vendor Subscription",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

interface Transaction {
  _id: string;
  amount?: number;
  currency?: string;
  status?: string;
  plan?: string;
  createdAt?: string;
}

interface SubscriptionInfo {
  subscriptionPlan?: string;
  subscriptionExpiresAt?: string | null;
  lifetimePremium?: boolean;
  premiumPurchasedAt?: string | null;
  isPremium?: boolean;
  transactions?: Transaction[];
}

const links = [
  { href: "/dashboard/vendor", label: "Overview & My Menu" },
  { href: "/dashboard/vendor/menu/new", label: "Add Menu Item" },
  { href: "/dashboard/vendor/orders", label: "Customer Orders" },
  { href: "/dashboard/vendor/subscription", label: "Subscription" },
  { href: "/profile", label: "Profile Settings" },
];

async function getSubscription(): Promise<{
  info: SubscriptionInfo | null;
  error: string | null;
  token: string | null;
}> {
  const { headers, token } = await getServerHeaders();
  if (!token) return { info: null, error: null, token: null };

  try {
    const res = await fetch(`${API_BASE}/api/vendor/subscription`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        info: null,
        error: data?.error || "Failed to load subscription",
        token,
      };
    }
    const info = (await res.json()) as SubscriptionInfo;
    return { info, error: null, token };
  } catch (err) {
    return {
      info: null,
      error: err instanceof Error ? err.message : "Failed to load subscription",
      token,
    };
  }
}

export default async function VendorSubscriptionPage() {
  const { info, error, token } = await getSubscription();

  if (!token) redirect("/login?callbackUrl=/dashboard/vendor/subscription");

  return (
    <DashboardShell
      title="Subscription"
      subtitle="Your Premium plan and payment history."
      links={links}
    >
      {error || !info ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error || "Subscription not found"}
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Plan"
              value={info.isPremium ? "Premium" : "Free"}
            />
            <StatCard
              label="Expires"
              value={
                info.lifetimePremium
                  ? "Never (legacy Lifetime)"
                  : info.subscriptionExpiresAt
                    ? new Date(info.subscriptionExpiresAt).toLocaleDateString()
                    : "—"
              }
            />
            <StatCard
              label="Premium since"
              value={
                info.premiumPurchasedAt
                  ? new Date(info.premiumPurchasedAt).toLocaleDateString()
                  : "—"
              }
            />
          </div>

          <VendorSubscriptionClient isPremium={Boolean(info.isPremium)} />

          <h2 className="mt-8 text-lg font-bold">Payment history</h2>
          {!info.transactions?.length ? (
            <p className="mt-3 rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
              No payments yet.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-2xl border bg-card">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {info.transactions.map((tx) => (
                    <tr key={tx._id} className="border-b last:border-0">
                      <td className="px-4 py-3 capitalize">
                        {tx.plan || "premium"}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {tx.amount != null
                          ? `${(tx.currency || "usd").toUpperCase()} ${Number(tx.amount).toFixed(2)}`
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
          )}
        </>
      )}
    </DashboardShell>
  );
}
