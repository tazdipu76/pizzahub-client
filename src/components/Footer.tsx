import { Mail, MapPin, Phone, Pizza } from "lucide-react";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

export default function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-extrabold"
          >
            <span className="bg-brand-gradient flex h-9 w-9 items-center justify-center rounded-full text-white">
              <Pizza className="h-5 w-5" />
            </span>
            Pizza<span className="text-primary">Hub</span>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">
            Hot &amp; fresh pizza from local kitchens, delivered to your door.
            Order in minutes, track your pizza, enjoy every slice.
          </p>
          <div className="mt-4 flex gap-2">
            {[
              {
                Icon: FaFacebookF,
                label: "Facebook",
                href: "https://facebook.com",
              },
              { Icon: FaXTwitter, label: "X (Twitter)", href: "https://x.com" },
              {
                Icon: FaInstagram,
                label: "Instagram",
                href: "https://instagram.com",
              },
              {
                Icon: FaYoutube,
                label: "YouTube",
                href: "https://youtube.com",
              },
            ].map(({ Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border hover:bg-muted hover:text-primary"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-bold">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li>
              <Link href="/menu" className="hover:text-primary">
                Browse Menu
              </Link>
            </li>
            <li>
              <Link
                href="/menu?category=Classic%20Pizzas"
                className="hover:text-primary"
              >
                Classic Pizzas
              </Link>
            </li>
            <li>
              <Link
                href="/menu?category=Specialty%20/%20Gourmet%20Pizzas"
                className="hover:text-primary"
              >
                Gourmet Pizzas
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold">Account</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/signup" className="hover:text-primary">
                Sign Up
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-primary">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/dashboard/customer" className="hover:text-primary">
                Customer Dashboard
              </Link>
            </li>
            <li>
              <Link href="/dashboard/vendor" className="hover:text-primary">
                Vendor Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" /> Dhaka, Bangladesh
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" /> +880 1234-567890
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" /> hello@pizzahub.example
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} PizzaHub. All rights reserved.
      </div>
    </footer>
  );
}
