import { Pizza } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import SignUpForm from "@/components/auth/SignUpForm";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "PizzaHub | Sign Up",
  description:
    "Create your PizzaHub account to order hot & fresh pizza or register your restaurant as a vendor.",
};

const SignUpPage = () => {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted/40 px-4 py-10">
      {/* Header */}
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
          <Pizza className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Create Your Account
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Join PizzaHub to order fresh pizzas or manage your restaurant menu.
        </p>
      </div>

      {/* Main Card + Client Component */}
      <Card className="w-full max-w-105 rounded-2xl border bg-card text-card-foreground shadow-xs">
        <CardContent className="p-6 sm:p-7">
          <SignUpForm />

          {/* Login link */}
          <p className="mt-5 text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-xs font-medium text-primary hover:underline"
            >
              Login
            </Link>
          </p>
        </CardContent>
      </Card>

      {/* Back to home */}
      <Link
        href="/"
        className="mt-6 text-xs text-muted-foreground hover:text-foreground"
      >
        ← Back to Home
      </Link>
    </div>
  );
};

export default SignUpPage;
