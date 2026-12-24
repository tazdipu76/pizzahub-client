"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

export default function VendorSubscriptionClient({
  isPremium,
}: {
  isPremium: boolean;
}) {
  const [upgrading, setUpgrading] = useState(false);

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

  if (isPremium) return null;

  return (
    <div className="mt-6 rounded-2xl border bg-card p-4 sm:p-5">
      <p className="font-bold">Upgrade to Premium</p>
      <p className="mt-1 text-sm text-muted-foreground break-words">
        Premium is purchased through Stripe Checkout. Access is activated only
        after server-side payment verification.
      </p>
      <Button
        className="mt-4 w-full sm:w-auto"
        onClick={upgrade}
        disabled={upgrading}
      >
        {upgrading ? "Opening Stripe…" : "Upgrade to Premium"}
      </Button>
    </div>
  );
}
