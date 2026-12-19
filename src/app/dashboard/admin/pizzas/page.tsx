"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminShell from "@/components/AdminShell";
import {
  deleteMenuItem,
  setMenuStatus as setMenuStatusApi,
} from "@/components/admin/menuActions";
import {
  formatAdminDate,
  vendorDisplayName,
} from "@/components/admin/PendingPizzaRows";
import { StatusBadge } from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { apiFetch, type MenuItem } from "@/lib/api";

export default function AdminPizzasPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [menuStatus, setMenuStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const mi = await apiFetch<{ items: MenuItem[] }>(
        `/api/admin/menu?status=${menuStatus}`,
      );
      setItems(mi.items);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load pizzas");
    } finally {
      setLoading(false);
    }
  }, [menuStatus]);

  useEffect(() => {
    void load();
  }, [load]);

  const patchStatus = async (
    id: string,
    patch: { status?: string; isActive?: boolean },
  ) => {
    if (await setMenuStatusApi(id, patch)) {
      toast.success("Pizza updated");
      void load();
    }
  };

  const remove = async (id: string) => {
    if (await deleteMenuItem(id)) void load();
  };

  return (
    <AdminShell title="All Pizzas">
      <div className="mb-4 flex justify-end">
        <select
          value={menuStatus}
          onChange={(e) => setMenuStatus(e.target.value)}
          className="h-10 rounded-md border bg-background px-3 text-sm"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[24px] border bg-card">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b text-[11px] font-bold tracking-widest text-muted-foreground">
                <th className="px-5 py-3">PIZZA</th>
                <th className="px-5 py-3">VENDOR</th>
                <th className="px-5 py-3">PRICE</th>
                <th className="px-5 py-3">STATUS</th>
                <th className="px-5 py-3">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-muted-foreground">
                    Loading pizzas…
                  </td>
                </tr>
              ) : !items.length ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-muted-foreground"
                  >
                    No pizzas found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="border-b last:border-b-0">
                    <td className="px-5 py-4">
                      <p className="font-bold">{item.itemName}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.category} · {formatAdminDate(item.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-4">{vendorDisplayName(item)}</td>
                    <td className="px-5 py-4 font-semibold">
                      ${Number(item.price).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {item.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              className="rounded-full bg-red-600 text-white hover:bg-red-700"
                              onClick={() =>
                                void patchStatus(item._id, {
                                  status: "approved",
                                })
                              }
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-full"
                              onClick={() =>
                                void patchStatus(item._id, {
                                  status: "rejected",
                                })
                              }
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() =>
                            void patchStatus(item._id, {
                              isActive: item.isActive === false,
                            })
                          }
                        >
                          {item.isActive === false ? "Publish" : "Unpublish"}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="rounded-full"
                          onClick={() => void remove(item._id)}
                        >
                          Delete
                        </Button>
                      </div>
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
