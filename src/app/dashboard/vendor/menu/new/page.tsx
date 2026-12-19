import { ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import VendorMenuForm from "@/components/VendorMenuForm";
import { getCurrentUser } from "@/lib/actions/auth-actions";
import { getMongoDb } from "@/lib/db";

// Free vendors may not add pizzas (limit is exactly zero). This server-side
// guard stops direct-URL access; the backend API independently enforces 403.
export default async function NewMenuItemPage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) redirect("/login?callbackUrl=/dashboard/vendor/menu/new");

  const db = await getMongoDb();
  const id = String(sessionUser.id);
  const fresh = await db.collection("user").findOne({
    _id: {
      $in: ObjectId.isValid(id) ? [new ObjectId(id), id] : [id],
    } as never,
  });
  const lifetime = Boolean(fresh?.lifetimePremium || fresh?.premiumPurchasedAt);
  const exp = fresh?.subscriptionExpiresAt
    ? new Date(fresh.subscriptionExpiresAt as Date)
    : null;
  const isPremium =
    lifetime ||
    (fresh?.subscriptionPlan === "premium" &&
      (!exp || exp.getTime() > Date.now()));
  if (!isPremium) redirect("/dashboard/vendor?premiumRequired=1");
  return (
    <DashboardShell
      title="Add Menu Item"
      subtitle="New items start as pending and need admin approval."
      links={[
        { href: "/dashboard/vendor", label: "Overview & My Menu" },
        { href: "/dashboard/vendor/menu/new", label: "Add Menu Item" },
        { href: "/dashboard/vendor/orders", label: "Customer Orders" },
        { href: "/profile", label: "Profile Settings" },
      ]}
    >
      <VendorMenuForm />
    </DashboardShell>
  );
}
