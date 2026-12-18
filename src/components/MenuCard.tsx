import { MapPin, Star } from "lucide-react";
import Link from "next/link";
import { FALLBACK_IMAGE, type MenuItem } from "@/lib/api";

export default function MenuCard({ item }: { item: MenuItem }) {
  const premium =
    item.isVendorPremium ||
    item.vendorPlan === "premium" ||
    item.vendor?.isPremium;
  return (
    <article className="pizza-card-hover flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.images?.[0] || FALLBACK_IMAGE}
          alt={item.itemName}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        {premium && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white shadow">
            <Star className="h-3 w-3 fill-current" /> Premium Vendor
          </span>
        )}
        <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-sm font-bold text-white">
          ${Number(item.price).toFixed(2)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {item.category}
        </p>
        <h3 className="text-lg font-bold leading-snug">{item.itemName}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {item.description}
        </p>
        <p className="mt-auto flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0" /> {item.location}
          <span className="text-muted-foreground/60">•</span>
          <span className="truncate font-medium text-foreground">
            {item.vendorName ||
              item.vendor?.businessName ||
              item.vendor?.name ||
              "PizzaHub Kitchen"}
          </span>
        </p>
        <Link
          href={`/menu/${item._id}`}
          className="mt-2 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
