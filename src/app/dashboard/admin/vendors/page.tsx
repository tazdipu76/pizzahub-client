import AdminShell from "@/components/AdminShell";
import AdminUsersSection from "@/components/admin/AdminUsersSection";

export default function AdminVendorsPage() {
  return (
    <AdminShell title="All Vendors">
      <AdminUsersSection fixedRole="vendor" />
    </AdminShell>
  );
}
