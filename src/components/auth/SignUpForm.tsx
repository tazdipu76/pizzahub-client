"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { signInSocial, signUp } from "@/lib/actions/auth-actions";
import { apiFetch, dashboardPathForRole } from "@/lib/api";
import { isValidImageUrl, prepareImageForUpload } from "@/lib/upload-imgbb";

type SignUpFormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: "customer" | "vendor";
  businessName: string;
  imageFile: File | null;
  imagePreview: string;
  imageUrl: string;
  isLoading: boolean;
  error: string;
};

const INITIAL_FORM_DATA: SignUpFormData = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "customer",
  businessName: "",
  imageFile: null,
  imagePreview: "",
  imageUrl: "",
  isLoading: false,
  error: "",
};

const SignUpForm = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<SignUpFormData>(INITIAL_FORM_DATA);

  const updateField = <K extends keyof SignUpFormData>(
    field: K,
    value: SignUpFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImage = (file: File | null) => {
    setFormData((prev) => {
      if (prev.imagePreview) URL.revokeObjectURL(prev.imagePreview);
      return {
        ...prev,
        imageFile: file,
        imagePreview: file ? URL.createObjectURL(file) : "",
        imageUrl: file ? "" : prev.imageUrl,
      };
    });
  };

  // Password validation rules
  const passwordChecks = [
    {
      label: "Lowercase letter (a-z)",
      valid: /[a-z]/.test(formData.password),
    },
    {
      label: "Uppercase letter (A-Z)",
      valid: /[A-Z]/.test(formData.password),
    },
    {
      label: "Number (0-9)",
      valid: /[0-9]/.test(formData.password),
    },
    {
      label: "Special character (@#$!%)",
      valid: /[^A-Za-z0-9]/.test(formData.password),
    },
  ];

  // Password strength calculation
  const strength = passwordChecks.filter((item) => item.valid).length;
  const strengthPercentage = (strength / 4) * 100;
  const strengthLabel = ["Weak", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor =
    strength <= 1
      ? "bg-destructive"
      : strength === 2
        ? "bg-yellow-500"
        : strength === 3
          ? "bg-blue-500"
          : "bg-green-500";
  const strengthTextColor =
    strength <= 1
      ? "text-destructive"
      : strength === 2
        ? "text-yellow-500"
        : strength === 3
          ? "text-blue-500"
          : "text-green-500";

  // Social authentication
  const handleSocialAuth = async (provider: "google" | "github") => {
    setFormData((prev) => ({ ...prev, error: "", isLoading: true }));

    try {
      const url = await signInSocial(provider);
      window.location.assign(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign up failed.";
      setFormData((prev) => ({ ...prev, error: message, isLoading: false }));
      toast.error("Sign up failed.");
    }
  };

  // Email authentication
  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateField("error", "");

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedImageUrl = formData.imageUrl.trim();

    if (!trimmedName || !trimmedEmail) {
      updateField("error", "Please enter your name and email address.");
      return;
    }

    if (formData.password.length < 6) {
      updateField("error", "Password must be at least 6 characters long.");
      return;
    }

    // Assignment rule: min 6 chars, at least one uppercase and one lowercase.
    if (!/[A-Z]/.test(formData.password) || !/[a-z]/.test(formData.password)) {
      updateField(
        "error",
        "Password must contain at least one uppercase and one lowercase letter.",
      );
      return;
    }
    void strength;

    if (formData.password !== formData.confirmPassword) {
      updateField("error", "Passwords do not match!");
      return;
    }

    if (
      !formData.imageFile &&
      trimmedImageUrl &&
      !isValidImageUrl(trimmedImageUrl)
    ) {
      updateField("error", "Please enter a valid http/https image URL.");
      return;
    }

    updateField("isLoading", true);

    // Validate/compress the image *before* creating the account, so an
    // unsupported or oversized photo fails visibly here instead of being
    // silently dropped after the account already exists.
    let preparedImage: File | null = null;
    if (formData.imageFile) {
      try {
        preparedImage = await prepareImageForUpload(formData.imageFile);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "This image cannot be uploaded.";
        setFormData((prev) => ({ ...prev, error: message, isLoading: false }));
        toast.error(message);
        return;
      }
    }

    try {
      const res = await signUp({
        name: trimmedName,
        email: trimmedEmail,
        password: formData.password,
        role: formData.role,
        businessName:
          formData.role === "vendor" ? formData.businessName : undefined,
      });

      if (!res?.user) {
        setFormData((prev) => ({
          ...prev,
          error: "Failed to create an account.",
          isLoading: false,
        }));
        toast.error("Failed to create an account.");
        return;
      }

      let finalImageUrl = "";
      if (preparedImage) {
        // Upload through the authenticated Express endpoint so the ImgBB
        // key stays server-only. Retry once: right after signup the session
        // cookie/token can take a moment to settle, and a first 401 must
        // not lose the image. Real errors are surfaced, never swallowed.
        const attemptUpload = async () => {
          const form = new FormData();
          form.append("image", preparedImage as File);
          const uploaded = await apiFetch<{ url: string }>(
            "/api/uploads/image",
            { method: "POST", body: form },
          );
          return uploaded.url;
        };
        try {
          finalImageUrl = await attemptUpload();
        } catch (firstErr) {
          try {
            await new Promise((r) => setTimeout(r, 700));
            finalImageUrl = await attemptUpload();
          } catch {
            const message =
              firstErr instanceof Error ? firstErr.message : "upload failed";
            toast(
              `Account created, but image upload failed (${message}). You can add one in Profile Settings.`,
            );
          }
        }
      } else if (trimmedImageUrl) {
        finalImageUrl = trimmedImageUrl;
      }

      if (finalImageUrl) {
        try {
          await apiFetch("/api/users/me", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: finalImageUrl }),
          });
        } catch {
          toast(
            "Account created, but saving profile image failed. You can update it in Profile Settings.",
          );
        }
      }

      toast.success("Account created successfully.");
      router.replace(dashboardPathForRole(formData.role));
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign up failed.";
      setFormData((prev) => ({ ...prev, error: message, isLoading: false }));
      toast.error("Sign up failed.");
    }
  };

  const activePreview =
    formData.imagePreview ||
    (isValidImageUrl(formData.imageUrl) ? formData.imageUrl.trim() : "");

  return (
    <>
      <form onSubmit={handleEmailAuth} noValidate className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs font-medium">
            Name
          </Label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Rahim Uddin"
            value={formData.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
            disabled={formData.isLoading}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-medium">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            required
            disabled={formData.isLoading}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-medium">
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                password: e.target.value,
                error: "",
              }))
            }
            required
            disabled={formData.isLoading}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />

          {formData.password.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Password strength
                </span>
                <span className={`text-xs font-semibold ${strengthTextColor}`}>
                  {strengthLabel}
                </span>
              </div>

              <div
                className="h-2 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuenow={strengthPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Password strength"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-in-out ${strengthColor}`}
                  style={{ width: `${strengthPercentage}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                {passwordChecks.map((check) => (
                  <div key={check.label} className="flex items-center gap-1.5">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                        check.valid
                          ? "bg-green-500/15 text-green-500"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {check.valid ? "✓" : "○"}
                    </span>
                    <span
                      className={`text-[11px] ${
                        check.valid ? "text-green-500" : "text-muted-foreground"
                      }`}
                    >
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className={`flex items-center gap-1.5 text-[11px] ${
                  formData.password.length >= 6
                    ? "text-green-500"
                    : "text-muted-foreground"
                }`}
              >
                <span>{formData.password.length >= 6 ? "✓" : "○"}</span>
                Minimum 6 characters
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword" className="text-xs font-medium">
            Confirm Password
          </Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                confirmPassword: e.target.value,
                error: "",
              }))
            }
            required
            disabled={formData.isLoading}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />
        </div>

        {/* Role */}
        <div className="space-y-1.5">
          <Label htmlFor="role" className="text-xs font-medium">
            Account Type
          </Label>
          <select
            id="role"
            value={formData.role}
            disabled={formData.isLoading}
            onChange={(e) =>
              updateField("role", e.target.value as "customer" | "vendor")
            }
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="customer">Customer — order pizza</option>
            <option value="vendor">
              Vendor — sell pizza (restaurant owner)
            </option>
          </select>
        </div>

        {formData.role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="businessName" className="text-xs font-medium">
              Restaurant / Business Name
            </Label>
            <Input
              id="businessName"
              value={formData.businessName}
              disabled={formData.isLoading}
              onChange={(e) => updateField("businessName", e.target.value)}
              placeholder="e.g. Slice House Dhaka"
              className="h-10 bg-background text-sm shadow-none"
            />
          </div>
        )}

        {/* Optional profile image (file OR direct URL) */}
        <div className="space-y-2">
          <Label htmlFor="profileImage" className="text-xs font-medium">
            Profile Image (optional)
          </Label>
          <Input
            id="profileImage"
            type="file"
            accept="image/*"
            disabled={formData.isLoading}
            onChange={(e) => handleImage(e.target.files?.[0] ?? null)}
            className="h-10 bg-background text-sm shadow-none"
          />

          <div className="space-y-1">
            <Label
              htmlFor="profileImageUrl"
              className="text-[11px] text-muted-foreground"
            >
              Or paste an image URL
            </Label>
            <Input
              id="profileImageUrl"
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={formData.imageUrl}
              disabled={formData.isLoading || Boolean(formData.imageFile)}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  imageUrl: e.target.value,
                  error: "",
                }))
              }
              className="h-10 bg-background text-sm shadow-none"
            />
          </div>

          {activePreview && (
            <div className="flex items-center gap-3 pt-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePreview}
                alt="Profile preview"
                className="h-12 w-12 rounded-full object-cover"
              />
              <button
                type="button"
                className="text-xs text-destructive underline"
                onClick={() => {
                  handleImage(null);
                  updateField("imageUrl", "");
                }}
              >
                Remove image
              </button>
            </div>
          )}
        </div>

        {/* Error Message */}
        {formData.error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {formData.error}
          </p>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={formData.isLoading}
          className="mt-2 h-10 w-full rounded-md text-sm font-medium"
        >
          {formData.isLoading ? "Please wait..." : "Create Account"}
        </Button>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">OR</span>
        <Separator className="flex-1" />
      </div>

      {/* Social Buttons */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          disabled={formData.isLoading}
          onClick={() => handleSocialAuth("google")}
          className="h-10 gap-2 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
        >
          <FcGoogle className="h-4 w-4 shrink-0" />
          Continue with Google
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={formData.isLoading}
          onClick={() => handleSocialAuth("github")}
          className="h-10 gap-2 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
        >
          <FaGithub className="h-4 w-4 shrink-0" />
          Continue with GitHub
        </Button>
      </div>
    </>
  );
};

export default SignUpForm;
