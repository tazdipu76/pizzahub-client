"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateUser } from "@/lib/actions/auth-actions";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const { data } = authClient.useSession();
  const user = data?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
        businessName?: string;
      }
    | undefined;
  const router = useRouter();
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBusinessName(user.businessName || "");
      setPreview(user.image || "");
    }
  }, [user]);

  const onImage = (file: File | null) => {
    setImageFile(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setPreview("");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl: string | undefined;
      if (imageFile) {
        const form = new FormData();
        form.append("image", imageFile);
        const uploaded = await apiFetch<{ url: string }>("/api/uploads/image", {
          method: "POST",
          body: form,
        });
        imageUrl = uploaded.url;
      } else if (!preview) {
        imageUrl = "";
      }
      // Express PATCH whitelists fields — role/plan/blocked can never change.
      await apiFetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          ...(user?.role === "vendor"
            ? { businessName: businessName.trim() }
            : {}),
          ...(imageUrl !== undefined ? { image: imageUrl } : {}),
        }),
      });
      await updateUser({
        name: name.trim(),
        image: imageUrl,
        businessName: user?.role === "vendor" ? businessName.trim() : undefined,
      });
      toast.success("Profile updated");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!data?.user)
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-muted-foreground">
        Please sign in to view your profile.
      </div>
    );

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">
        Profile Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {user?.email} • Role: {user?.role || "customer"} (role &amp;
        subscription cannot be changed here)
      </p>

      <form
        onSubmit={save}
        className="mt-6 space-y-5 rounded-2xl border bg-card p-6 shadow-sm"
      >
        <div className="flex items-center gap-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Profile"
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
              {(name || user?.name || "P")[0]?.toUpperCase()}
            </span>
          )}
          <div className="space-y-2">
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => onImage(e.target.files?.[0] ?? null)}
            />
            <div className="flex gap-2 text-sm">
              {preview && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="text-destructive underline"
                >
                  Remove image
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />
        </div>

        {user?.role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Restaurant / Business Name</Label>
            <Input
              id="businessName"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              maxLength={120}
            />
          </div>
        )}

        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save Profile"}
        </Button>
      </form>
    </div>
  );
}
