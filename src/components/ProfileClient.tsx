"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateUser } from "@/lib/actions/auth-actions";
import { apiFetch } from "@/lib/api";
import { prepareImageForUpload } from "@/lib/upload-imgbb";

export interface ProfileUser {
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  businessName?: string;
}

interface ProfileClientProps {
  initialUser: ProfileUser;
}

export default function ProfileClient({ initialUser }: ProfileClientProps) {
  const router = useRouter();
  const [name, setName] = useState(initialUser.name || "");
  const [businessName, setBusinessName] = useState(
    initialUser.businessName || "",
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(initialUser.image || "");
  const [saving, setSaving] = useState(false);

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
        const prepared = await prepareImageForUpload(imageFile);
        const form = new FormData();
        form.append("image", prepared);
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
          ...(initialUser.role === "vendor"
            ? { businessName: businessName.trim() }
            : {}),
          ...(imageUrl !== undefined ? { image: imageUrl } : {}),
        }),
      });

      await updateUser({
        name: name.trim(),
        image: imageUrl,
        businessName:
          initialUser.role === "vendor" ? businessName.trim() : undefined,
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

  return (
    <form
      onSubmit={save}
      className="mt-6 space-y-5 rounded-2xl border bg-card p-4 sm:p-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row items-center gap-4 sm:items-center sm:flex-wrap">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Profile"
            className="h-20 w-20 rounded-full object-cover sm:shrink-0"
          />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground sm:shrink-0">
            {(name || initialUser.name || "P")[0]?.toUpperCase()}
          </span>
        )}
        <div className="flex-1 min-w-0 space-y-2">
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => onImage(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
          />
          <div className="flex flex-col sm:flex-row gap-2 text-sm">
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

      {initialUser.role === "vendor" && (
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

      <Button type="submit" disabled={saving} className="w-full sm:w-auto">
        {saving ? "Saving…" : "Save Profile"}
      </Button>
    </form>
  );
}
