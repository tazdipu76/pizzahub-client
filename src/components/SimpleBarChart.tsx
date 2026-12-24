"use client";

// Lightweight CSS bar chart (no chart dependency needed).
export default function SimpleBarChart({
  title,
  data,
}: {
  title: string;
  data: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <h3 className="font-bold">{title}</h3>
      <div className="mt-4 space-y-3">
        {data.map((d) => (
          <div
            key={d.label}
            className="grid grid-cols-[110px_1fr_36px] items-center gap-3 text-sm"
          >
            <span className="truncate text-muted-foreground">{d.label}</span>
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.round((d.value / max) * 100)}%` }}
              />
            </div>
            <span className="text-right font-semibold">{d.value}</span>
          </div>
        ))}
        {!data.length && (
          <p className="text-sm text-muted-foreground">No data yet.</p>
        )}
      </div>
    </div>
  );
}
