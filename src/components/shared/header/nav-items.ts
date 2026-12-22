export type NavUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

export const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse Menu" },
] as const;
