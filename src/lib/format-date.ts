import type { MenuItem } from "./api";

// Pure display helpers shared by Server and Client Components.
// NOTE: these must NOT live in a "use client" module: importing a plain
// function from a client module into a Server Component creates a client
// reference, and calling it during server render throws ("Attempted to
// call ... from the server") — that is what broke the admin All Orders
// page whenever at least one order existed.

export function formatAdminDate(value?: string): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function vendorDisplayName(item: MenuItem): string {
  return (
    item.vendor?.businessName ||
    item.vendor?.name ||
    item.vendorName ||
    "Vendor"
  );
}
