"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";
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
import type { MenuItem } from "@/lib/api";

interface AdminPizzasClientProps {
  initialItems: MenuItem[];
  initialStatus: string;
  initialError?: string | null;
}

export default function AdminPizzasClient({
  initialItems,
  initialStatus,
  initialError = null,
}: AdminPizzasClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleStatusChange = (nextStatus: string) => {
    const query = nextStatus === "all" ? "" : `?status=${nextStatus}`;
    startTransition(() => {
      router.replace(`/admin/pizzas${query}`, { scroll: false });
    });
  };

  const patchStatus = async (
    id: string,
    patch: { status?: string; isActive?: boolean },
  ) => {
    setBusyId(id);
    try {
      if (await setMenuStatusApi(id, patch)) {
        toast.success("Pizza updated");
        startTransition(() => {
          router.refresh();
        });
      }
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    setBusyId(id);
    try {
      if (await deleteMenuItem(id)) {
        startTransition(() => {
          router.refresh();
        });
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="mb-4 flex justify-end">
        <select
          value={initialStatus}
          onChange={(e) => handleStatusChange(e.target.value)}
          disabled={isPending}
          className="h-10 rounded-md border bg-background px-3 text-sm"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {initialError ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {initialError}
        </p>
      ) : (
        <div
          className={`overflow-x-auto rounded-[24px] border bg-card ${
            isPending ? "opacity-70" : ""
          }`}
        >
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
              {!initialItems.length ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-muted-foreground"
                  >
                    No pizzas found.
                  </td>
                </tr>
              ) : (
                initialItems.map((item) => {
                  const isBusy = busyId === item._id || isPending;

                  return (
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
                                disabled={isBusy}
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
                                disabled={isBusy}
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
                            disabled={isBusy}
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
                            disabled={isBusy}
                            className="rounded-full"
                            onClick={() => void remove(item._id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}