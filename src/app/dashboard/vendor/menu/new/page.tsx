import DashboardShell from "@/components/DashboardShell";
import VendorMenuForm from "@/components/VendorMenuForm";

export default function NewMenuItemPage() {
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
