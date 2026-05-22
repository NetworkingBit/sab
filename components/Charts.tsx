import { formatMetric } from "@/lib/format";

export function BreakdownBar({
  segments,
}: {
  segments: { label: string; value: number | null; className: string }[];
}) {
  const available = segments.filter((segment) => typeof segment.value === "number");
  const total = available.reduce((sum, segment) => sum + (segment.value ?? 0), 0);

  if (available.length === 0 || total === 0) {
    return <p className="text-sm font-semibold text-slate-600">Not available</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
        {available.map((segment) => (
          <div
            key={segment.label}
            className={segment.className}
            style={{ width: `${((segment.value ?? 0) / total) * 100}%` }}
            title={`${segment.label}: ${segment.value}`}
          />
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {segments.map((segment) => (
          <div key={segment.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 font-medium text-slate-700">
              <span className={`h-2.5 w-2.5 rounded-full ${segment.className}`} />
              {segment.label}
            </span>
            <span className="font-bold text-slate-950">{formatMetric(segment.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MiniBarList({
  items,
}: {
  items: { label: string; value: number | null; max?: number }[];
}) {
  const max =
    items.reduce((largest, item) => Math.max(largest, item.max ?? item.value ?? 0), 0) || 1;

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-semibold text-slate-700">{item.label}</span>
            <span className="font-bold text-slate-950">{formatMetric(item.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            {typeof item.value === "number" ? (
              <div
                className="h-2 rounded-full bg-blue-600"
                style={{ width: `${Math.min((item.value / max) * 100, 100)}%` }}
              />
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
