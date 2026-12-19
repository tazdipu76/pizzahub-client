import { getTokenFromClient } from "./getTokenClient";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;

export type Role = "customer" | "vendor" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  businessName?: string;
  subscriptionPlan?: string;
  subscriptionExpiresAt?: string | Date | null;
  isBlocked?: boolean;
}

export interface VendorInfo {
  id: string;
  name?: string;
  businessName?: string;
  image?: string;
  isPremium?: boolean;
  email?: string;
}

export interface MenuItem {
  _id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected";
  isActive?: boolean;
  isVendorPremium?: boolean;
  vendorName?: string;
  vendorPlan?: string;
  vendor?: VendorInfo | null;
  createdAt?: string;
}

export interface Order {
  _id: string;
  itemId: string;
  itemName?: string;
  itemImage?: string;
  unitPrice?: number;
  vendorId: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  createdAt?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  withAuth = true,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (withAuth) {
    const token = await getTokenFromClient();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  if (
    init.body &&
    typeof init.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  const data = (await res.json().catch(() => null)) as T & {
    error?: string;
    message?: string;
  };
  if (!res.ok) {
    throw new Error(
      data?.error || data?.message || `Request failed (${res.status})`,
    );
  }
  return data;
}

export const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

export function dashboardPathForRole(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80";
