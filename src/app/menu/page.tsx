"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import MenuCard from "@/components/MenuCard";
import {
  API_BASE_URL,
  CATEGORIES,
  type MenuItem,
  type Paginated,
} from "@/lib/api";

function Skeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

function Browse() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") || "all",
  );
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<MenuItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "12", sort });
      if (search.trim()) qs.set("search", search.trim());
      if (category !== "all") qs.set("category", category);
      if (location.trim()) qs.set("location", location.trim());
      const res = await fetch(`${API_BASE_URL}/api/menu?${qs.toString()}`);
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.error || "Failed to load menu");
      setData(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menu");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, category, location]);

  useEffect(() => {
    void load();
  }, [load]);

  const reset = (fn: () => void) => () => {
    fn();
    setPage(1);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Browse Menu
      </h1>
      <p className="mt-2 text-muted-foreground">
        Approved pizzas from local vendors. Search, filter and sort — all on the
        server.
      </p>

      <div className="mt-6 grid gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => reset(() => setSearch(e.target.value))()}
            placeholder="Search by name…"
            className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm"
          />
        </label>
        <select
          value={category}
          onChange={(e) => reset(() => setCategory(e.target.value))()}
          className="h-10 rounded-lg border bg-background px-3 text-sm"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          value={location}
          onChange={(e) => reset(() => setLocation(e.target.value))()}
          placeholder="Filter by location…"
          className="h-10 rounded-lg border bg-background px-3 text-sm"
        />
        <select
          value={sort}
          onChange={(e) => reset(() => setSort(e.target.value))()}
          className="h-10 rounded-lg border bg-background px-3 text-sm"
        >
          <option value="newest">Sort: Newest</option>
          <option value="price_asc">Sort: Price low → high</option>
          <option value="price_desc">Sort: Price high → low</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => {
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders never reorder
            return <Skeleton key={i} />;
          })}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center text-destructive">
          {error}{" "}
          <button
            type="button"
            className="underline"
            onClick={() => void load()}
          >
            Retry
          </button>
        </div>
      ) : !data?.items.length ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-12 text-center">
          <p className="font-semibold">No pizzas match your search</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different name, category or location.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted-foreground">
            Showing {data.items.length} of {data.total} pizzas
            {search.trim() && (
              <>
                {" "}
                for “
                <span className="font-medium text-foreground">
                  {search.trim()}
                </span>
                ”
              </>
            )}
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item) => (
              <MenuCard key={item._id} item={item} />
            ))}
          </div>
          {data.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <span className="text-sm">
                Page {data.page} of {data.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-muted-foreground">
          Loading menu…
        </div>
      }
    >
      <Browse />
    </Suspense>
  );
}
