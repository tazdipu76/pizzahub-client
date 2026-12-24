import type { Metadata } from "next";
import { redirect } from "next/navigation";
import VendorDashboardClient, {
  type Stats,
} from "@/components/VendorDashboardClient";
import type { MenuItem } from "@/lib/api";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getVendorData(): Promise<{
  stats: Stats | null;
  items: MenuItem[];
  error: string | null;
  token: string | null;
}> {
  const tokenRes = await getServerHeaders();
  if (!tokenRes.token)
    return { stats: null, items: [], error: null, token: null };

  const [statsRes, menuRes] = await Promise.all([
    fetch(`${API_BASE}/api/vendor/stats`, {
      headers: tokenRes.headers,
      cache: "no-store",
    }),
    fetch(`${API_BASE}/api/vendor/menu`, {
      headers: tokenRes.headers,
      cache: "no-store",
    }),
  ]);

  if (!statsRes.ok || !menuRes.ok) {
    const errBody = await (!statsRes.ok ? statsRes : menuRes)
      .json()
      .catch(() => ({}));
    return {
      stats: null,
      items: [],
      error: errBody?.error || "Failed to load vendor dashboard",
      token: tokenRes.token,
    };
  }

  const [stats, menu] = (await Promise.all([
    statsRes.json(),
    menuRes.json(),
  ])) as [Stats, { items: MenuItem[] }];

  return { stats, items: menu.items ?? [], error: null, token: tokenRes.token };
}

interface VendorDashboardPageProps {
  searchParams: Promise<{ premiumRequired?: string | string[] }>;
}

export default async function VendorDashboardPage({
  searchParams,
}: VendorDashboardPageProps) {
  const [params, { stats, items, error, token }] = await Promise.all([
    searchParams,
    getVendorData(),
  ]);

  if (!token) redirect("/login?callbackUrl=/dashboard/vendor");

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
