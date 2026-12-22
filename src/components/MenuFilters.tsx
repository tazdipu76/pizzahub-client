"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { CATEGORIES } from "@/lib/api";

interface MenuFiltersProps {
  initialSearch: string;
  initialCategory: string;
  initialLocation: string;
  initialSort: string;
}

export default function MenuFilters({
  initialSearch,
  initialCategory,
  initialLocation,
  initialSort,
}: MenuFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState(initialLocation);
  const [sort, setSort] = useState(initialSort);

  const pushFilters = (next: {
    search: string;
    category: string;
    location: string;
    sort: string;
  }) => {
    const qs = new URLSearchParams();
    if (next.search.trim()) qs.set("search", next.search.trim());
    if (next.category !== "all") qs.set("category", next.category);
    if (next.location.trim()) qs.set("location", next.location.trim());
    if (next.sort !== "newest") qs.set("sort", next.sort);

    const query = qs.toString();
    startTransition(() => {
      router.replace(query ? `/menu?${query}` : "/menu", { scroll: false });
    });
  };

  // Debounce text inputs so typing doesn't spam server requests.
  useEffect(() => {
    if (
      search === initialSearch &&
      location === initialLocation
    ) {
      return;
    }
    const timer = setTimeout(() => {
      pushFilters({ search, category, location, sort });
    }, 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, location]);

  return (
    <div
      className={`mt-6 grid gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4 ${
        isPending ? "opacity-70" : ""
      }`}
    >
      <label className="relative block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name…"
          className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm"
        />
      </label>

      <select
        value={category}
        onChange={(e) => {
          const next = e.target.value;
          setCategory(next);
          pushFilters({ search, category: next, location, sort });
        }}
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
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Filter by location…"
        className="h-10 rounded-lg border bg-background px-3 text-sm"
      />

      <select
        value={sort}
        onChange={(e) => {
          const next = e.target.value;
          setSort(next);
          pushFilters({ search, category, location, sort: next });
        }}
        className="h-10 rounded-lg border bg-background px-3 text-sm"
      >
        <option value="newest">Sort: Newest</option>
        <option value="price_asc">Sort: Price low → high</option>
        <option value="price_desc">Sort: Price high → low</option>
      </select>
    </div>
  );
}