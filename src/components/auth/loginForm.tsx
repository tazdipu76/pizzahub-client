"use client";

import { BookOpen } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type React from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import {
  getCurrentUser,
  signIn,
  signInSocial,
} from "@/lib/actions/auth-actions";

import { dashboardPathForRole } from "@/lib/api";
import { getTokenFromClient } from "@/lib/getTokenClient";

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get("blocked") === "1"
      ? "Your account has been blocked. Please contact support."
      : "",
  );

  // Social Authentication
  const handleSocialAuth = async (provider: "google" | "github") => {
    setIsLoading(true);
    setError("");

    try {
      const url = await signInSocial(provider);
      window.location.assign(url);
    } catch (err) {
      const message = `Authentication error: ${
        err instanceof Error ? err.message : "Unknown error"
      }`;

      setError(message);
      toast.error("Login failed.");
      setIsLoading(false);
    }
  };

  // Email Authentication
  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const res = await signIn({ email, password });

      if (!res?.user) {
        setError("Invalid email or password.");
        toast.error("Invalid email or password.");
        return;
      }

      // Session cookie is authoritative; JWT is fetched lazily.
      await getTokenFromClient().catch(() => undefined);

      toast.success("Logged in successfully.");

      const current = await getCurrentUser().catch(() => null);
      const explicitCallback = searchParams.get("callbackUrl");
      const target = explicitCallback || dashboardPathForRole(current?.role);

      router.replace(target);
      router.refresh();
    } catch (err) {
      const message = `Authentication error: ${
        err instanceof Error ? err.message : "Unknown error"
      }`;

      setError(message);
      toast.error("Login failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted/40 px-4 py-10">
      {/* Header */}
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
          <BookOpen className="h-5 w-5" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Login to PizzaHub
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to order hot &amp; fresh pizza, track deliveries, and manage
          your orders.
        </p>
      </div>

      {/* Main Card */}
      <Card className="w-full max-w-[420px] rounded-2xl border bg-card text-card-foreground shadow-xs">
        <CardContent className="p-6 sm:p-7">
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-medium text-foreground"
              >
                Email
              </Label>

              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-foreground"
              >
                Password
              </Label>

              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-10 bg-background text-sm shadow-none focus-visible:ring-1"
              />

              {/* Forgot Password - UI Only */}
              <div className="flex justify-end pt-1">
                <span className="cursor-pointer text-xs font-medium text-primary transition-colors duration-200 hover:text-primary/70 hover:underline">
                  Forgot Password?
                </span>
              </div>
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
              {isLoading ? "Please wait..." : "Login"}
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

          {/* Sign Up Link */}
          <p className="mt-5 text-center text-xs text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="text-xs font-medium text-primary hover:underline"
            >
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>

      {/* Back to Home */}
      <Link
        href="/"
        className="mt-6 text-xs text-muted-foreground hover:text-foreground"
      >
        ← Back to Home
      </Link>
    </div>
  );
};

export default LoginForm;
