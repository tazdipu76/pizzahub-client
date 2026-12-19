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
import { getTokenFromClient } from "@/lib/getTokenClient";

const SignUpForm = () => {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [businessName, setBusinessName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImage = (file: File | null) => {
    setImageFile(file);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  };

  // Password validation rules
  const passwordChecks = [
    {
      label: "Lowercase letter (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "Uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "Number (0-9)",
      valid: /[0-9]/.test(password),
    },
    {
      label: "Special character (@#$!%)",
      valid: /[^A-Za-z0-9]/.test(password),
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
    setError("");
    setIsLoading(true);

    try {
      const url = await signInSocial(provider);
      window.location.assign(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign up failed.";
      setError(message);
      toast.error("Sign up failed.");
      setIsLoading(false);
    }
  };

  // Email authentication
  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail) {
      setError("Please enter your name and email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    // Assignment rule: min 6 chars, at least one uppercase and one lowercase.
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError(
        "Password must contain at least one uppercase and one lowercase letter.",
      );
      return;
    }
    void strength;

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signUp({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role,
        businessName: role === "vendor" ? businessName : undefined,
      });

      if (!res?.user) {
        setError("Failed to create an account.");
        toast.error("Failed to create an account.");
        setIsLoading(false);
        return;
      }

      // The session cookie from sign-up is authoritative. The JWT is only
      // needed for Express calls and is fetched lazily by apiFetch, so a
      // token-fetch hiccup must not abort an otherwise successful signup.
      await getTokenFromClient().catch(() => undefined);

      // Optional profile image: upload through Express/ImgBB, then save URL.
      if (imageFile) {
        try {
          const form = new FormData();
          form.append("image", imageFile);
          const { url } = await apiFetch<{ url: string }>(
            "/api/uploads/image",
            { method: "POST", body: form },
          );
          await apiFetch("/api/users/me", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: url }),
          });
        } catch {
          toast(
            "Account created, but profile image upload failed. You can add one in Profile Settings.",
          );
        }
      }

      toast.success("Account created successfully.");
      router.replace(dashboardPathForRole(role));
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign up failed.";
      setError(message);
      toast.error("Sign up failed.");
      setIsLoading(false);
    }
  };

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
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isLoading}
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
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
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            required
            disabled={isLoading}
            className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
          />

          {/* Password Strength Progress Bar */}
          {password.length > 0 && (
            <div className="space-y-3 pt-2">
              {/* Strength Title */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Password strength
                </span>

                <span className={`text-xs font-semibold ${strengthTextColor}`}>
                  {strengthLabel}
                </span>
              </div>

              {/* Progress Bar */}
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
                  style={{
                    width: `${strengthPercentage}%`,
                  }}
                />
              </div>

              {/* Validation Checklist */}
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

              {/* Minimum Length */}
              <div
                className={`flex items-center gap-1.5 text-[11px] ${
                  password.length >= 6
                    ? "text-green-500"
                    : "text-muted-foreground"
                }`}
              >
                <span>{password.length >= 6 ? "✓" : "○"}</span>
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
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError("");
            }}
            required
            disabled={isLoading}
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
            value={role}
            disabled={isLoading}
            onChange={(e) => setRole(e.target.value as "customer" | "vendor")}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="customer">Customer — order pizza</option>
            <option value="vendor">
              Vendor — sell pizza (restaurant owner)
            </option>
          </select>
        </div>

        {role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="businessName" className="text-xs font-medium">
              Restaurant / Business Name
            </Label>
            <Input
              id="businessName"
              value={businessName}
              disabled={isLoading}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Slice House Dhaka"
              className="h-10 bg-background text-sm shadow-none"
            />
          </div>
        )}

        {/* Optional profile image */}
        <div className="space-y-1.5">
          <Label htmlFor="profileImage" className="text-xs font-medium">
            Profile Image (optional)
          </Label>
          <Input
            id="profileImage"
            type="file"
            accept="image/*"
            disabled={isLoading}
            onChange={(e) => handleImage(e.target.files?.[0] ?? null)}
            className="h-10 bg-background text-sm shadow-none"
          />
          {imagePreview && (
            <div className="flex items-center gap-3 pt-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Profile preview"
                className="h-12 w-12 rounded-full object-cover"
              />
              <button
                type="button"
                className="text-xs text-destructive underline"
                onClick={() => handleImage(null)}
              >
                Remove image
              </button>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="mt-2 h-10 w-full rounded-md text-sm font-medium"
        >
          {isLoading ? "Please wait..." : "Create Account"}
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
          disabled={isLoading}
          onClick={() => handleSocialAuth("google")}
          className="h-10 gap-2 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
        >
          <FcGoogle className="h-4 w-4 shrink-0" />
          Continue with Google
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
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
