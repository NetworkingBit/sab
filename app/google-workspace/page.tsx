"use client";

import { Badge } from "@/components/Badge";
import { BreakdownBar } from "@/components/Charts";
import { MetricCard, SectionCard } from "@/components/Card";
import { DataTable } from "@/components/Table";
import { useClient } from "@/components/ClientContext";
import { useApi } from "@/components/useApi";
import { itemMatchesClient } from "@/lib/clients";

type GoogleUser = {
  clientName: string;
  primaryEmail: string;
  name: string;
  active: boolean;
  suspended: boolean;
  isAdmin: boolean;
  isEnrolledIn2Sv: boolean;
};

export default function GoogleWorkspacePage() {
  const { selectedClient, lastRefreshed } = useClient();
  const usersApi = useApi<GoogleUser[]>("/api/google-workspace/users", lastRefreshed);
  const users = (usersApi.payload?.data ?? []).filter((user) =>
    itemMatchesClient(user, selectedClient),
  );
  const active = users.filter((user) => user.active).length;
  const suspended = users.filter((user) => user.suspended).length;
  const enrolled = users.filter((user) => user.isEnrolledIn2Sv).length;
  const missing = users.filter((user) => !user.isEnrolledIn2Sv).length;
  const admins = users.filter((user) => user.isAdmin).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">Google Workspace</h1>
          <p className="mt-2 text-sm font-medium text-slate-600">
            Placeholder-ready Workspace security reporting. Unconfigured API data is clearly
            marked as sample.
          </p>
        </div>
        {usersApi.payload?.source ? <Badge label={usersApi.payload.source} /> : null}
      </div>

      {usersApi.payload?.warning ? (
        <SectionCard title="Google Workspace data warning">
          <p className="font-semibold text-amber-800">{usersApi.payload.warning}</p>
        </SectionCard>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Users" value={users.length} state={usersApi.payload?.source} />
        <MetricCard label="Active Users" value={active} state={usersApi.payload?.source} />
        <MetricCard label="Suspended Users" value={suspended} state={usersApi.payload?.source} />
        <MetricCard label="2-Step Verification Enabled" value={enrolled} state={usersApi.payload?.source} />
        <MetricCard label="2-Step Verification Missing" value={missing} state={usersApi.payload?.source} />
        <MetricCard label="Admin Users" value={admins} state={usersApi.payload?.source} />
        <MetricCard label="Suspicious Login Events" value={null} helper="Google Reports API is not configured." />
      </div>

      <SectionCard title="2-Step Verification coverage">
        <BreakdownBar
          segments={[
            { label: "Enabled", value: enrolled, className: "bg-emerald-500" },
            { label: "Missing", value: missing, className: "bg-rose-500" },
          ]}
        />
      </SectionCard>

      <SectionCard title="Workspace users">
        <DataTable
          rows={users}
          columns={[
            { header: "Client", cell: (row) => row.clientName },
            { header: "Primary Email", cell: (row) => row.primaryEmail },
            { header: "Name", cell: (row) => row.name },
            { header: "Active", cell: (row) => (row.active ? "Yes" : "No") },
            { header: "Suspended", cell: (row) => (row.suspended ? "Yes" : "No") },
            { header: "Admin", cell: (row) => (row.isAdmin ? "Yes" : "No") },
            { header: "2-Step Verification", cell: (row) => <Badge label={row.isEnrolledIn2Sv ? "Enabled" : "Missing"} /> },
          ]}
        />
      </SectionCard>
    </div>
  );
}
