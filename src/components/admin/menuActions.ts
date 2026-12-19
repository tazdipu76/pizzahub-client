import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

export async function setMenuStatus(
  id: string,
  patch: { status?: string; isActive?: boolean },
): Promise<boolean> {
  try {
    await apiFetch(`/api/admin/menu/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    return true;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "Update failed");
    return false;
  }
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  if (!confirm("Delete this pizza permanently?")) return false;
  try {
    await apiFetch(`/api/admin/menu/${id}`, { method: "DELETE" });
    toast.success("Pizza deleted");
    return true;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "Delete failed");
    return false;
  }
}
