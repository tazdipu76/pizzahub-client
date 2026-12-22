import type { Metadata } from "next";
import { cookies } from "next/headers";
import ProfileClient, { type ProfileUser } from "@/components/ProfileClient";

export const metadata: Metadata = {
  title: "Profile Settings",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";

async function getCurrentUser(): Promise<ProfileUser | null> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${API_BASE}/api/users/me`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });

    if (!res.ok) return null;

    const body = await res.json().catch(() => null);
    // API response সরাসরি user object অথবা { user } হতে পারে
    return (body?.user ?? body ?? null) as ProfileUser | null;
  } catch {
    return null;
  }
}

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-muted-foreground">
        Please sign in to view your profile.
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">
        Profile Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {user.email} • Role: {user.role || "customer"} (role &amp;
        subscription cannot be changed here)
      </p>

      <ProfileClient initialUser={user} />
    </div>
  );
}