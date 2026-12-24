export default function MenuLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6"
      aria-busy="true"
    >
      <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {["1", "2", "3", "4", "5", "6"].map((key) => (
          <div key={key} className="h-56 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
