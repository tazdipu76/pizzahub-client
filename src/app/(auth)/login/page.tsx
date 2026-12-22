import { Loader2 } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/auth/loginForm";

export const metadata: Metadata = {
  title: "PizzaHub | Login",
  description:
    "Sign in to PizzaHub to order hot & fresh pizza, track deliveries, and manage your orders.",
};

const LoginPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
};

export default LoginPage;
