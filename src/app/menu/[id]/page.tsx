import ItemDetailClient from "./ItemDetailClient";

// Next.js 15+/16: route params are a Promise in Server Components.
// Await once here and pass the resolved id down — never `use(use(params))`.
export default async function MenuDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ItemDetailClient id={id} />;
}
