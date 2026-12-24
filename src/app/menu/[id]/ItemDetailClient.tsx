"use client";

import { CalendarDays, Heart, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  API_BASE_URL,
  apiFetch,
  FALLBACK_IMAGE,
  jsonInit,
  type MenuItem,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface Review {
  _id: string;
  userName?: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export default function ItemDetailClient({
  id,
  initialUser = null,
}: {
  id: string;
  // Session user resolved on the server (see page.tsx). The client session
  // hook below is only a fallback — it must never downgrade a server-known
  // signed-in user to "Sign in to Order" while pending/failed to load.
  initialUser?: { name?: string; role?: string } | null;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const clientUser = session?.user as
    | { role?: string; name?: string }
    | undefined;
  const user = initialUser ?? clientUser;
  const signedIn = Boolean(user);
  const sessionPending = isPending && !signedIn;
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/reviews/${id}`);
      const body = await res.json().catch(() => null);
      if (res.ok) setReviews(body?.reviews ?? []);
    } catch {
      /* reviews are optional decoration */
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/menu/${id}`);
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new Error(body?.error || "Menu item not found");
        if (!cancelled) setItem(body.item);
      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Failed to load item");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    void loadReviews();
    return () => {
      cancelled = true;
    };
  }, [id, loadReviews]);

  useEffect(() => {
    if (user?.role !== "customer") return;
    apiFetch<{ favorites: string[] }>("/api/favorites")
      .then((b) => setIsFavorite((b.favorites || []).includes(id)))
      .catch(() => {});
  }, [id, user?.role]);

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signedIn) {
      router.push(`/login?callbackUrl=/menu/${id}`);
      return;
    }
    if (user?.role && user.role !== "customer") {
      toast.error("Only customers can place pizza orders.");
      return;
    }
    setPlacing(true);
    try {
      await apiFetch(
        "/api/orders",
        jsonInit("POST", {
          itemId: id,
          deliveryDate,
          deliveryAddress,
          message,
        }),
      );
      toast.success("Order placed! The vendor will confirm shortly.");
      router.push("/dashboard/customer");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      const body = await apiFetch<{ isFavorite: boolean }>(
        `/api/favorites/${id}`,
        { method: "POST" },
      );
      setIsFavorite(body.isFavorite);
      toast.success(
        body.isFavorite ? "Added to favorites" : "Removed from favorites",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch(
        "/api/reviews",
        jsonInit("POST", { itemId: id, rating, comment }),
      );
      toast.success("Review submitted");
      setComment("");
      void loadReviews();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit review",
      );
    }
  };

  if (loading)
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="h-72 animate-pulse rounded-3xl bg-muted" />
        <div className="mt-6 h-8 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    );
  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Pizza not found</h1>
        <p className="mt-2 text-muted-foreground">
          {error || "This item may have been removed or is not approved yet."}
        </p>
        <Link
          href="/menu"
          className="mt-4 inline-block font-semibold text-primary underline"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  const vendorName =
    item.vendorName ||
    item.vendor?.businessName ||
    item.vendor?.name ||
    "PizzaHub Kitchen";
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="grid gap-6 sm:gap-10 lg:grid-cols-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.images?.[0] || FALLBACK_IMAGE}
            alt={item.itemName}
            className="aspect-[16/11] w-full rounded-3xl object-cover shadow-lg"
          />
          {item.images?.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {item.images.slice(1, 5).map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            {item.category}
          </p>
          <h1 className="mt-1 break-words text-3xl font-extrabold tracking-tight sm:text-4xl">
            {item.itemName}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" /> {item.location} • by {vendorName}
          </p>
          <p className="mt-4 text-3xl font-extrabold text-primary">
            ${Number(item.price).toFixed(2)}
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {item.description}
          </p>

          {user?.role === "customer" && (
            <button
              type="button"
              onClick={toggleFavorite}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`}
              />
              {isFavorite ? "Saved to favorites" : "Save to favorites"}
            </button>
          )}

          {user?.role === "customer" ? (
            <form
              onSubmit={placeOrder}
              className="mt-6 space-y-4 rounded-2xl border bg-card p-5 shadow-sm"
            >
              <h2 className="font-bold">Place your order</h2>
              <div className="space-y-1.5">
                <Label htmlFor="deliveryDate">
                  <CalendarDays className="mr-1 inline h-4 w-4" />
                  Delivery Date
                </Label>
                <Input
                  id="deliveryDate"
                  type="date"
                  required
                  min={today}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deliveryAddress">Delivery Address</Label>
                <Input
                  id="deliveryAddress"
                  required
                  placeholder="House, road, area…"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="message">Special Instructions (optional)</Label>
                <textarea
                  id="message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Extra cheese, less spicy…"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <Button type="submit" disabled={placing} className="w-full">
                {placing ? "Placing order…" : "Order Now"}
              </Button>
              <p className="text-xs text-muted-foreground">
                No card payment needed — pay the vendor on delivery. Price is
                confirmed by the server.
              </p>
            </form>
          ) : sessionPending ? (
            <div className="mt-6">
              <Button disabled aria-busy="true" className="w-full sm:w-auto">
                Checking your session…
              </Button>
            </div>
          ) : signedIn ? (
            <p className="mt-6 rounded-xl border bg-muted/50 p-4 text-sm text-muted-foreground">
              You are signed in as a {user?.role || "user"}. Only customer
              accounts can place orders.
            </p>
          ) : (
            <div className="mt-6">
              <Button
                className="w-full sm:w-auto"
                onClick={() => router.push(`/login?callbackUrl=/menu/${id}`)}
              >
                Sign in to Order
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-14">
        <h2 className="text-2xl font-bold">Reviews ({reviews.length})</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {reviews.length ? (
            reviews.map((r) => (
              <article key={r._id} className="rounded-2xl border bg-card p-4">
                <p className="flex items-center gap-1">
                  {["star-1", "star-2", "star-3", "star-4", "star-5"]
                    .slice(0, r.rating)
                    .map((starKey) => (
                      <Star
                        key={starKey}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  <span className="ml-2 text-sm font-semibold">
                    {r.userName || "Customer"}
                  </span>
                </p>
                {r.comment && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {r.comment}
                  </p>
                )}
              </article>
            ))
          ) : (
            <p className="text-muted-foreground">
              No reviews yet — be the first to taste and tell.
            </p>
          )}
        </div>
        {user?.role === "customer" && (
          <form
            onSubmit={submitReview}
            className="mt-6 max-w-xl space-y-3 rounded-2xl border bg-card p-5"
          >
            <h3 className="font-bold">Write a review</h3>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="h-10 rounded-md border bg-background px-3 text-sm"
              aria-label="Rating"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="How was it?"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
            <Button type="submit">Submit Review</Button>
          </form>
        )}
      </section>
    </div>
  );
}
