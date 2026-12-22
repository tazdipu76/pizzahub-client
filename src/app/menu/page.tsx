import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import MenuCard from "@/components/MenuCard";
import MenuFilters from "@/components/MenuFilters";
import { API_BASE_URL, type MenuItem, type Paginated } from "@/lib/api";

export const metadata: Metadata = {
  title: "Browse Menu",
  description:
    "Approved pizzas from local vendors. Search, filter and sort — all on the server.",
};

interface BrowsePageProps {
  searchParams: Promise<{
    search?: string | string[];
    category?: string | string[];
    location?: string | string[];
    sort?: string | string[];
    page?: string | string[];
  }>;
}

function getParam(value: string | string[] | undefined, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

async function getMenuData(params: {
  search: string;
  category: string;
  location: string;
  sort: string;
  page: number;
}): Promise<{
  data: Paginated<MenuItem> | null;
  error: string | null;
}> {
  try {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: "12",
      sort: params.sort,
    });
    if (params.search.trim()) qs.set("search", params.search.trim());
    if (params.category !== "all") qs.set("category", params.category);
    if (params.location.trim()) qs.set("location", params.location.trim());

    const res = await fetch(`${API_BASE_URL}/api/menu?${qs.toString()}`, {
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        data: null,
        error: body?.error || "Failed to load menu",
      };
    }

    return { data: body as Paginated<MenuItem>, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to load menu",
    };
  }
}

function buildPageHref(
  params: {
    search: string;
    category: string;
    location: string;
    sort: string;
  },
  targetPage: number,
) {
  const qs = new URLSearchParams();
  if (params.search.trim()) qs.set("search", params.search.trim());
  if (params.category !== "all") qs.set("category", params.category);
  if (params.location.trim()) qs.set("location", params.location.trim());
  if (params.sort !== "newest") qs.set("sort", params.sort);
  if (targetPage > 1) qs.set("page", String(targetPage));

  const query = qs.toString();
  return query ? `/menu?${query}` : "/menu";
}

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const raw = await searchParams;
  const search = getParam(raw.search);
  const category = getParam(raw.category, "all");
  const location = getParam(raw.location);
  const sort = getParam(raw.sort, "newest");
  const parsedPage = Number(getParam(raw.page, "1"));
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const { data, error } = await getMenuData({
    search,
    category,
    location,
    sort,
    page,
  });

  const retryHref = buildPageHref({ search, category, location, sort }, page);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Browse Menu
      </h1>
      <p className="mt-2 text-muted-foreground">
        Approved pizzas from local vendors. Search, filter and sort — all on the
        server.
      </p>

      <MenuFilters
        initialSearch={search}
        initialCategory={category}
        initialLocation={location}
        initialSort={sort}
      />

      {error ? (
        <div className="mt-8 rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center text-destructive">
          {error}{" "}
          <Link href={retryHref} className="underline">
            Retry
          </Link>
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
              {page <= 1 ? (
                <span className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm opacity-40">
                  <ChevronLeft className="h-4 w-4" /> Prev
                </span>
              ) : (
                <Link
                  href={buildPageHref(
                    { search, category, location, sort },
                    page - 1,
                  )}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </Link>
              )}

              <span className="text-sm">
                Page {data.page} of {data.totalPages}
              </span>

              {page >= data.totalPages ? (
                <span className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm opacity-40">
                  Next <ChevronRight className="h-4 w-4" />
                </span>
              ) : (
                <Link
                  href={buildPageHref(
                    { search, category, location, sort },
                    page + 1,
                  )}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}