import AdminShell from "@/components/AdminShell";
import AdminUsersSection from "@/components/admin/AdminUsersSection";

export default function AdminCustomersPage() {
  return (
    <AdminShell title="All Customers">
      <AdminUsersSection fixedRole="customer" />
    </AdminShell>
  );
}
