import AdminShell from "@/components/AdminShell";
import AdminUsersSection from "@/components/admin/AdminUsersSection";

export default function AdminUsersPage() {
  return (
    <AdminShell title="All Users">
      <AdminUsersSection />
    </AdminShell>
  );
}
