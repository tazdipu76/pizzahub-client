"use client";

import { useRouter } from "next/navigation";
import PendingPizzaRows from "@/components/admin/PendingPizzaRows";
import type { MenuItem } from "@/lib/api";

interface AdminApprovalsClientProps {
  initialItems: MenuItem[];
  initialError?: string | null;
}

export default function AdminApprovalsClient({
  initialItems,
  initialError = null,
}: AdminApprovalsClientProps) {
  const router = useRouter();

  if (initialError) {
    return (
      <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
        {initialError}
      </p>
    );
  }

  if (!initialItems.length) {
    return (
      <div className="rounded-[24px] border bg-card px-6 py-10 text-center text-muted-foreground">
        No pending pizzas awaiting approval.
      </div>
    );
  }

  return (
    <PendingPizzaRows
      items={initialItems}
      onChanged={() => router.refresh()}
    />
  );
}