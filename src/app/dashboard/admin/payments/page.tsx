"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { StatusBadge } from "@/components/DashboardShell";
import { apiFetch, type VendorInfo } from "@/lib/api";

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

export default function AdminPaymentsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ transactions: Transaction[] }>("/api/admin/transactions")
      .then((b) => setTransactions(b.transactions))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Failed to load payments",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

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
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-muted-foreground">
                    Loading payment records…
                  </td>
                </tr>
              ) : !transactions.length ? (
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
