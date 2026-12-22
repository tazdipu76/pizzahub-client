import type { Metadata } from "next";
import { cookies } from "next/headers";
import DashboardShell from "@/components/DashboardShell";
import VendorMenuForm from "@/components/VendorMenuForm";
import type { MenuItem } from "@/lib/api";

export const metadata: Metadata = {
  title: "Edit Menu Item",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

const links = [
  { href: "/dashboard/vendor", label: "Overview & My Menu" },
  { href: "/dashboard/vendor/menu/new", label: "Add Menu Item" },
  { href: "/dashboard/vendor/orders", label: "Customer Orders" },
  { href: "/profile", label: "Profile Settings" },
];

async function getVendorMenuItem(id: string): Promise<{
  item: MenuItem | null;
  error: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/vendor/menu`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { item: null, error: data?.error || "Failed to load menu item" };
    }

    const body = (await res.json()) as { items: MenuItem[] };
    const found = body.items?.find((i) => i._id === id) ?? null;
    if (!found) return { item: null, error: "Menu item not found" };

    return { item: found, error: null };
  } catch (err) {
    return {
      item: null,
      error: err instanceof Error ? err.message : "Failed to load menu item",
    };
  }
}

interface EditMenuItemPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMenuItemPage({
  params,
}: EditMenuItemPageProps) {
  const { id } = await params;
  const { item, error } = await getVendorMenuItem(id);

  return (
    <DashboardShell
      title="Edit Menu Item"
      subtitle="Material changes to approved items require re-approval."
      links={links}
    >
      {error || !item ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error || "Menu item not found"}
        </p>
      ) : (
        <VendorMenuForm item={item} />
      )}
    </DashboardShell>
  );
}