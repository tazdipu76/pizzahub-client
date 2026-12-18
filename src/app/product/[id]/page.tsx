import { redirect } from "next/navigation";

// Legacy product URLs now resolve to the canonical menu detail route.
// Params are awaited exactly once (Next.js 16 async params) — the old
// nested `use(use(params))` threw "An unsupported type was passed to use()".
export default async function LegacyProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/menu/${id}`);
}
