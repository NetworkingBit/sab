import type { DataState, StatusLevel } from "@/lib/types";

const statusClasses: Record<string, string> = {
  Healthy: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  "Needs Review": "bg-amber-100 text-amber-800 ring-amber-200",
  Critical: "bg-rose-100 text-rose-800 ring-rose-200",
  "Not available": "bg-slate-100 text-slate-700 ring-slate-200",
  Live: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  "Sample Data": "bg-violet-100 text-violet-800 ring-violet-200",
  "Not Configured": "bg-slate-100 text-slate-700 ring-slate-200",
  Error: "bg-rose-100 text-rose-800 ring-rose-200",
  "Partial Sync": "bg-amber-100 text-amber-800 ring-amber-200",
  Enabled: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  Missing: "bg-rose-100 text-rose-800 ring-rose-200",
  Unknown: "bg-slate-100 text-slate-700 ring-slate-200",
  Licensed: "bg-blue-100 text-blue-800 ring-blue-200",
  Unlicensed: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function Badge({ label }: { label: StatusLevel | DataState | string }) {
  const normalized =
    label === "live"
      ? "Live"
      : label === "sample"
        ? "Sample Data"
        : label === "not_configured"
          ? "Not Configured"
          : label === "partial"
            ? "Partial Sync"
            : label === "error"
              ? "Error"
              : label;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
        statusClasses[normalized] ?? "bg-slate-100 text-slate-800 ring-slate-200"
      }`}
    >
      {normalized}
    </span>
  );
}
