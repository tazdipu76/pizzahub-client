import type { Metadata } from "next";
import { cookies } from "next/headers";
import VendorDashboardClient, {
  type Stats,
} from "@/components/VendorDashboardClient";
import type { MenuItem } from "@/lib/api";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getVendorData(): Promise<{
  stats: Stats | null;
  items: MenuItem[];
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const headers = { Cookie: cookieStore.toString() };

    const [statsRes, menuRes] = await Promise.all([
      fetch(`${API_BASE}/api/vendor/stats`, { headers, cache: "no-store" }),
      fetch(`${API_BASE}/api/vendor/menu`, { headers, cache: "no-store" }),
    ]);

    if (!statsRes.ok || !menuRes.ok) {
      const errBody = await (!statsRes.ok ? statsRes : menuRes)
        .json()
        .catch(() => ({}));
      return {
        stats: null,
        items: [],
        error: errBody?.error || "Failed to load vendor dashboard",
      };
    }

    const [stats, menu] = (await Promise.all([
      statsRes.json(),
      menuRes.json(),
    ])) as [Stats, { items: MenuItem[] }];

    return { stats, items: menu.items ?? [], error: null };
  } catch (err) {
    return {
      stats: null,
      items: [],
      error:
        err instanceof Error ? err.message : "Failed to load vendor dashboard",
    };
  }
}

interface VendorDashboardPageProps {
  searchParams: Promise<{ premiumRequired?: string | string[] }>;
}

export default async function VendorDashboardPage({
  searchParams,
}: VendorDashboardPageProps) {
  const [params, { stats, items, error }] = await Promise.all([
    searchParams,
    getVendorData(),
  ]);
  const premiumRequired = params.premiumRequired === "1";

  return (
    <VendorDashboardClient
      initialStats={stats}
      initialItems={items}
      initialError={error}
      premiumRequired={premiumRequired}
    />
  );
}