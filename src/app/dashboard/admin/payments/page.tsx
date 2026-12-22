import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminShell from "@/components/AdminShell";
import { StatusBadge } from "@/components/DashboardShell";
import type { VendorInfo } from "@/lib/api";

export const metadata: Metadata = {
  title: "Payment Records",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

interface Transaction {
  _id: string;
  vendorId?: string;
  vendor?: VendorInfo | null;
  amount?: number;
  currency?: string;
  status?: string;
  createdAt?: string;
  plan?: string;
}

async function getTransactions(): Promise<{
  transactions: Transaction[];
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/admin/transactions`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        transactions: [],
        error: data?.error || "Failed to load payments",
      };
    }

    const body = (await res.json()) as { transactions: Transaction[] };
    return { transactions: body.transactions ?? [], error: null };
  } catch (err) {
    return {
      transactions: [],
      error: err instanceof Error ? err.message : "Failed to load payments",
    };
  }
}

export default async function AdminPaymentsPage() {
  const { transactions, error } = await getTransactions();

  return (
    <AdminShell title="Payment Records">
      <p className="mb-4 text-sm text-muted-foreground">
        Read-only — payment records can only be created by verified Stripe
        payments.
      </p>
      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[24px] border bg-card">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b text-[11px] font-bold tracking-widest text-muted-foreground">
                <th className="px-5 py-3">VENDOR</th>
                <th className="px-5 py-3">PLAN</th>
                <th className="px-5 py-3">AMOUNT</th>
                <th className="px-5 py-3">STATUS</th>
                <th className="px-5 py-3">DATE</th>
              </tr>
            </thead>
            <tbody>
              {!transactions.length ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-muted-foreground"
                  >
                    No payment records yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx._id} className="border-b last:border-b-0">
                    <td className="px-5 py-4">
                      {tx.vendor?.businessName ||
                        tx.vendor?.name ||
                        tx.vendorId}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      {tx.plan || "premium"}
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      {tx.amount != null
                        ? `${(tx.currency || "usd").toUpperCase()} ${Number(tx.amount).toFixed(2)}`
                        : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={tx.status || "pending"} />
                    </td>
                    <td className="px-5 py-4">
                      {tx.createdAt
                        ? new Date(tx.createdAt).toLocaleString()
                        : ""}
                    </td>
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