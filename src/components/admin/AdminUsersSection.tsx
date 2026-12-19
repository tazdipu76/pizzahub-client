"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

interface AdminUser {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  subscriptionPlan?: string;
  lifetimePremium?: boolean;
  isBlocked?: boolean;
}

export default function AdminUsersSection({
  fixedRole,
}: {
  fixedRole?: "vendor" | "customer";
}) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter] = useState(fixedRole || "all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (userSearch.trim()) qs.set("search", userSearch.trim());
      if (roleFilter !== "all") qs.set("role", roleFilter);
      const us = await apiFetch<{ users: AdminUser[] }>(
        `/api/users/admin/list?${qs.toString()}`,
      );
      setUsers(us.users);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [userSearch, roleFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleBlock = async (user: AdminUser) => {
    try {
      await apiFetch(`/api/users/admin/${user._id}/block`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBlocked: !user.isBlocked }),
      });
      toast.success(user.isBlocked ? "User unblocked" : "User blocked");
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <section>
      <div className="flex flex-wrap gap-2">
        <Input
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          placeholder="Search name or email…"
          className="max-w-xs"
        />
      </div>
      {error ? (
        <p className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-[24px] border bg-card">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Plan</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-muted-foreground">
                    Loading users…
                  </td>
                </tr>
              ) : !users.length ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-6 text-center text-muted-foreground"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="border-b last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-semibold">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </td>
                    <td className="px-5 py-3 capitalize">
                      {u.role || "customer"}
                    </td>
                    <td className="px-5 py-3 capitalize">
                      {u.lifetimePremium
                        ? "Lifetime Premium"
                        : u.subscriptionPlan || "free"}
                    </td>
                    <td className="px-5 py-3">
                      {u.isBlocked ? (
                        <span className="font-semibold text-destructive">
                          Blocked
                        </span>
                      ) : (
                        "Active"
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void toggleBlock(u)}
                      >
                        {u.isBlocked ? "Unblock" : "Block"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
