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

  const initials = (name || initialUser.name || "P")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <form
      onSubmit={save}
      className="mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-sm animate-fade-in-up"
    >
      {/* Top Brand Cover Banner */}
      <div className="bg-hero-gradient relative h-28 sm:h-32 w-full border-b border-border/60">
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_top_right,var(--brand-accent),transparent_55%)]" />
      </div>

      {/* Main Content Container */}
      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
        {/* Avatar & Quick Header */}
        <div className="relative -mt-12 sm:-mt-14 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
            {/* Avatar with subtle border & hover upload trigger */}
            <div className="relative group shrink-0">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt="Profile"
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-full object-cover ring-4 ring-card shadow-md bg-muted"
                />
              ) : (
                <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full bg-brand-gradient text-3xl sm:text-4xl font-bold text-primary-foreground ring-4 ring-card shadow-md">
                  {initials}
                </div>
              )}

              <Label
                htmlFor="profile-image"
                title="Change photo"
                className="absolute bottom-0 right-0 flex h-8 w-8 sm:h-9 sm:w-9 cursor-pointer items-center justify-center rounded-full bg-card text-foreground border border-border shadow-sm transition-all duration-200 hover:bg-brand hover:text-primary-foreground hover:border-brand"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </Label>
            </div>

            {/* Name / Email / Role Summary */}
            <div className="pb-1 space-y-1 min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground truncate max-w-[260px] sm:max-w-sm">
                  {name || initialUser.name || "Your Profile"}
                </h2>
                {initialUser.role && (
                  <span className="inline-flex items-center rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-semibold capitalize text-brand border border-brand/20">
                    {initialUser.role}
                  </span>
                )}
              </div>
              {initialUser.email && (
                <p className="text-sm text-muted-foreground truncate max-w-[260px] sm:max-w-md">
                  {initialUser.email}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Upload Control Strip */}
        <div className="mb-6 rounded-2xl border border-dashed border-border bg-muted/40 p-4 transition-colors hover:bg-muted/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-center sm:text-left min-w-0">
              <p className="text-sm font-medium text-foreground">
                Profile Picture
              </p>
              <p className="text-xs text-muted-foreground truncate max-w-full sm:max-w-xs">
                {imageFile
                  ? `Selected: ${imageFile.name}`
                  : "JPG, PNG, or WebP. Recommended square image."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              <Label
                htmlFor="profile-image"
                className="inline-flex h-9 w-full sm:w-auto cursor-pointer items-center justify-center rounded-full bg-primary px-4 text-xs sm:text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-brand-hover active:scale-[0.98]"
              >
                Choose Image
              </Label>

              <Input
                id="profile-image"
                type="file"
                accept="image/*"
                onChange={(e) => onImage(e.target.files?.[0] ?? null)}
                className="sr-only"
              />

              {preview && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={removeImage}
                  className="h-9 w-full sm:w-auto rounded-full text-xs sm:text-sm text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-6 h-px w-full bg-border/70" />

        {/* Form Fields Grid */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div
            className={`space-y-2 ${
              initialUser.role === "vendor" ? "" : "sm:col-span-2"
            }`}
          >
            <Label
              htmlFor="name"
              className="text-sm font-medium text-foreground"
            >
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
              placeholder="Enter your full name"
              className="h-11 rounded-xl border-input bg-background px-3.5 text-sm transition-all focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {initialUser.role === "vendor" && (
            <div className="space-y-2">
              <Label
                htmlFor="businessName"
                className="text-sm font-medium text-foreground"
              >
                Restaurant / Business Name
              </Label>
              <Input
                id="businessName"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                maxLength={120}
                placeholder="e.g. PizzaHub Dhanmondi"
                className="h-11 rounded-xl border-input bg-background px-3.5 text-sm transition-all focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          )}

          {initialUser.email && (
            <div className="space-y-2 sm:col-span-2">
              <Label
                htmlFor="email-readonly"
                className="text-sm font-medium text-muted-foreground"
              >
                Email Address (read-only)
              </Label>
              <Input
                id="email-readonly"
                value={initialUser.email}
                disabled
                readOnly
                className="h-11 rounded-xl border-input bg-muted/50 px-3.5 text-sm text-muted-foreground cursor-not-allowed"
              />
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border/70 pt-5">
          <p className="text-center sm:text-left text-xs text-muted-foreground">
            Changes will update across your account immediately.
          </p>

          <Button
            type="submit"
            disabled={saving}
            className="h-11 w-full sm:w-auto min-w-[150px] rounded-full bg-brand-gradient px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-70"
          >
            {saving ? "Saving…" : "Save Profile"}
          </Button>
        </div>
      </div>
    </form>
  );
}