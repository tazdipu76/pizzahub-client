"use client";

import { Ban, Check } from "lucide-react";
import toast from "react-hot-toast";
import { StatusBadge } from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { FALLBACK_IMAGE, type MenuItem } from "@/lib/api";
import { formatAdminDate, vendorDisplayName } from "@/lib/format-date";
import { setMenuStatus } from "./menuActions";

/**
 * Pending-pizza rows in the approvals reference style: one card table with
 * PRODUCT / VENDOR / PRICE / STATUS / ACTIONS columns and Approve/Reject.
 * Renders nothing when there are no pending items (pages show their own
 * empty state).
 */
export default function PendingPizzaRows({
  items,
  onChanged,
}: {
  items: MenuItem[];
  onChanged: () => void | Promise<void>;
}) {
  if (!items.length) return null;

  const act = async (id: string, status: "approved" | "rejected") => {
    const ok = await setMenuStatus(id, { status });
    if (ok) {
      toast.success(
        status === "approved" ? "Pizza approved" : "Pizza rejected",
      );
      await onChanged();
    }
  };

  return (
    <div className="overflow-hidden rounded-[24px] border bg-card">
      {/* Desktop: grid table */}
      <div className="hidden sm:block">
        <div className="grid-cols-[2fr_1.2fr_0.7fr_0.7fr_1fr] gap-3 border-b px-5 py-3 text-[11px] font-bold tracking-widest text-muted-foreground">
          <span>PRODUCT</span>
          <span>VENDOR</span>
          <span>PRICE</span>
          <span>STATUS</span>
          <span>ACTIONS</span>
        </div>
        {items.map((item) => (
          <article
            key={item._id}
            className="grid gap-3 border-b px-5 py-4 last:border-b-0 sm:grid-cols-[2fr_1.2fr_0.7fr_0.7fr_1fr] sm:items-center"
          >
            <div className="flex min-w-0 items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.images?.[0] || FALLBACK_IMAGE}
                alt=""
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-bold">{item.itemName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.description}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.category} · {formatAdminDate(item.createdAt)}
                </p>
              </div>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm">{vendorDisplayName(item)}</p>
              <p className="truncate text-xs text-muted-foreground">
                {item.vendor?.email || ""}
              </p>
            </div>
            <p className="text-sm">৳{Number(item.price).toFixed(2)}</p>
            <div>
              <StatusBadge status={item.status} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                className="h-9 rounded-full bg-red-600 px-4 text-white hover:bg-red-700"
                onClick={() => void act(item._id, "approved")}
              >
                <Check className="size-4" />
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-9 rounded-full border-red-200 px-4 text-red-600 hover:bg-red-50 hover:text-red-600"
                onClick={() => void act(item._id, "rejected")}
              >
                <Ban className="size-4" />
                Reject
              </Button>
            </div>
          </article>
        ))}
      </div>

      {/* Mobile: cards */}
      <div className="grid gap-3 sm:hidden">
        {items.map((item) => (
          <article key={item._id} className="rounded-[24px] border bg-card p-4">
            <div className="flex min-w-0 items-start gap-3 mb-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.images?.[0] || FALLBACK_IMAGE}
                alt=""
                className="h-12 w-12 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="font-bold truncate">{item.itemName}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {vendorDisplayName(item)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.category} · {formatAdminDate(item.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">
                ৳{Number(item.price).toFixed(2)}
              </p>
              <StatusBadge status={item.status} />
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                className="flex-1 h-9 rounded-full bg-red-600 text-white hover:bg-red-700"
                onClick={() => void act(item._id, "approved")}
              >
                <Check className="size-4" />
                Approve
              </Button>
              <Button
                size="sm"
                className="flex-1 h-9 rounded-full border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-600"
                onClick={() => void act(item._id, "rejected")}
              >
                <Ban className="size-4" />
                Reject
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
