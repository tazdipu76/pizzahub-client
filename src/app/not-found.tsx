
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Home,
  Pizza,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-16">
      <div className="w-full max-w-lg text-center">
        {/* Pizza Icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <Pizza className="h-10 w-10" strokeWidth={1.5} />
        </div>

        {/* Error Number */}
        <h1 className="text-8xl font-extrabold tracking-tighter text-primary sm:text-9xl">
          404
        </h1>

        {/* Error Message */}
        <div className="mt-5 space-y-3">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Oops! Page Not Found
          </h2>

          <p className="mx-auto max-w-sm text-sm leading-6 text-muted-foreground sm:text-base">
            Looks like this page went missing! Maybe it was eaten by someone
            hungry. Let&apos;s get you back to something delicious.
          </p>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            className="h-11 w-full rounded-full px-6 sm:w-auto"
          >
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => window.history.back()}
            className="h-11 w-full rounded-full px-6 sm:w-auto"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>

        {/* Footer Text */}
        <div className="mt-12 border-t pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary/70"
          >
            PizzaHub
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <p className="mt-2 text-xs text-muted-foreground">
            Fresh pizza, fresh experience. 🍕
          </p>
        </div>
      </div>
    </main>
  );
}
