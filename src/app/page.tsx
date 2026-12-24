import {
  ArrowRight,
  Bike,
  ChefHat,
  Clock3,
  Leaf,
  Pizza,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import MenuCard from "@/components/MenuCard";
import Reveal from "@/components/Reveal";
import {
  API_BASE_URL,
  CATEGORIES,
  type MenuItem,
  type Paginated,
} from "@/lib/api";

async function getFeatured(): Promise<MenuItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/menu?featured=true&limit=6`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Paginated<MenuItem>;
    return data.items ?? [];
  } catch {
    return [];
  }
}

const categoryIcons = [Pizza, Leaf, ChefHat, Sparkles, Clock3, Bike];

export default async function Home() {
  const featured = await getFeatured();

  return (
    <div>
      {/* Hero */}
      <section className="bg-hero-gradient">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-20">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              <Bike className="h-4 w-4" /> Fast local delivery
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Hot &amp; Fresh Pizza{" "}
              <span className="text-gradient">Delivered to Your Door</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">
              From wood-fired classics to gourmet specialties — browse approved
              pizzas from trusted local kitchens, pick your delivery time, and
              enjoy every slice.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground shadow hover:opacity-90"
              >
                Explore Pizza Menu <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center rounded-xl border bg-background px-6 py-3 font-semibold hover:bg-muted"
              >
                Create Account
              </Link>
            </div>
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Categories</dt>
                <dd className="text-xl font-bold">6</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="text-xl font-bold">Same day</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="text-xl font-bold">Free → Premium</dd>
              </div>
            </dl>
          </Reveal>
          <Reveal delay={0.15}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80"
              alt="Fresh pepperoni pizza"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl"
            />
          </Reveal>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight">
            Pizza Categories
          </h2>
          <p className="mt-2 text-muted-foreground">
            Six categories, one perfect pizza for every mood.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category, i) => {
            const Icon = categoryIcons[i] ?? Pizza;
            return (
              <Reveal key={category} delay={i * 0.05}>
                <Link
                  href={`/menu?category=${encodeURIComponent(category)}`}
                  className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="bg-brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block font-bold">{category}</span>
                    <span className="text-sm text-muted-foreground">
                      Browse {category.toLowerCase()}
                    </span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Featured menu */}
      <section className="bg-secondary/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <h2 className="text-3xl font-extrabold tracking-tight">
                Featured Menu Items
              </h2>
              <p className="mt-2 text-muted-foreground">
                Premium vendors are featured first. Only approved, active items
                appear here.
              </p>
            </Reveal>
            <Link
              href="/menu"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              View all pizzas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {featured.length ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item, i) => (
                <Reveal key={item._id} delay={i * 0.06}>
                  <MenuCard item={item} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed bg-card p-10 text-center text-muted-foreground">
              No featured pizzas yet — vendors are firing up their ovens. Check
              back soon or browse the full menu.
            </div>
          )}
        </div>
      </section>

      {/* Why PizzaHub */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-center text-3xl font-extrabold tracking-tight">
            Why Choose PizzaHub?
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Approved kitchens only",
              text: "Every menu item is reviewed by an admin before it can be ordered. Pending or rejected items never reach customers.",
            },
            {
              icon: Clock3,
              title: "Your schedule, your slice",
              text: "Choose your delivery date when you order and add special instructions for the kitchen.",
            },
            {
              icon: Sparkles,
              title: "Premium picks first",
              text: "Premium vendors get featured placement, so the best-rated kitchens surface first on the homepage.",
            },
          ].map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="h-full rounded-2xl border bg-card p-6 shadow-sm">
                <f.icon className="h-8 w-8 text-primary" />
                <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-secondary/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-center text-3xl font-extrabold tracking-tight">
              How PizzaHub Works
            </h2>
          </Reveal>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              [
                "1",
                "Browse & search",
                "Filter by category or location, sort by price, and open any pizza for details.",
              ],
              [
                "2",
                "Order in seconds",
                "Pick a delivery date, add your address and a note — no card needed to order pizza.",
              ],
              [
                "3",
                "Track your order",
                "The vendor accepts your order; follow its status from your Customer Dashboard.",
              ],
            ].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.08}>
                <li className="h-full rounded-2xl border bg-card p-6 text-center shadow-sm">
                  <span className="bg-brand-gradient mx-auto flex h-11 w-11 items-center justify-center rounded-full text-lg font-extrabold text-white">
                    {n}
                  </span>
                  <h3 className="mt-3 font-bold">{t}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
