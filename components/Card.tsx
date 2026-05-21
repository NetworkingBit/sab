import { Badge } from "./Badge";
import { formatMetric, stateLabel } from "@/lib/format";
import type { DataState, MetricValue } from "@/lib/types";

export function MetricCard({
  label,
  value,
  helper,
  state,
}: {
  label: string;
  value: MetricValue;
  helper?: string;
  state?: DataState;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">{label}</p>
        {state ? <Badge label={stateLabel(state) ?? state} /> : null}
      </div>
      <div className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
        {formatMetric(value)}
      </div>
      {helper ? <p className="mt-2 text-sm text-slate-600">{helper}</p> : null}
    </section>
  );
}

export function SectionCard({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-950">{title}</h2>
          {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
