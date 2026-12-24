import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ensureMongoConnected } from "@/lib/mongo";
import ItemDetailClient from "./ItemDetailClient";

// Resolve the session user on the server (same cookie the Navbar uses) and
// pass it down, so the order CTA never depends solely on the client-side
// session fetch — which can be pending or fail and wrongly show
// "Sign in to Order" to an already logged-in customer.
// Next.js 16: route params are a Promise in Server Components — await once
// here and pass the resolved id down, never `use(use(params))`.
export default async function MenuDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  await ensureMongoConnected().catch(() => undefined);
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null);
  const user = session?.user as
    | { name?: string; role?: string; isBlocked?: boolean }
    | undefined;

  return (
    <ItemDetailClient
      id={id}
      initialUser={
        user && !user.isBlocked ? { name: user.name, role: user.role } : null
      }
    />
  );
}
