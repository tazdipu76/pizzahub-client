"use client";

import { Ban, Check } from "lucide-react";
import toast from "react-hot-toast";
import { StatusBadge } from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { FALLBACK_IMAGE, type MenuItem } from "@/lib/api";
import { setMenuStatus } from "./menuActions";

export function formatAdminDate(value?: string) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function vendorDisplayName(item: MenuItem) {
  return (
    item.vendor?.businessName ||
    item.vendor?.name ||
    item.vendorName ||
    "Vendor"
  );
}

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
      <div className="hidden grid-cols-[2fr_1.2fr_0.7fr_0.7fr_1fr] gap-3 border-b px-5 py-3 text-[11px] font-bold tracking-widest text-muted-foreground sm:grid">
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
  );
}
