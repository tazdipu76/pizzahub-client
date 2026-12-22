import Link from "next/link";
import { PUBLIC_NAV_LINKS } from "./nav-items";

type NavLinksProps = {
  dashboardPath: string;
  isAuthenticated: boolean;
};

export default function NavLinks({
  dashboardPath,
  isAuthenticated,
}: NavLinksProps) {
  return (
    <div className="hidden items-center gap-6 md:flex">
      {PUBLIC_NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="text-sm font-medium hover:text-primary"
        >
          {item.label}
        </Link>
      ))}
      {isAuthenticated && (
        <Link
          href={dashboardPath}
          className="text-sm font-medium hover:text-primary"
        >
          Dashboard
        </Link>
      )}
    </div>
  );
}
