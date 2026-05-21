"use client";

import { BreakdownBar, MiniBarList } from "@/components/Charts";
import { MetricCard, SectionCard } from "@/components/Card";
import { useClient } from "@/components/ClientContext";
import { useApi } from "@/components/useApi";
import { itemMatchesClient } from "@/lib/clients";
import type { DataState } from "@/lib/types";

type Ticket = { client: string; status: string };
type DattoDevice = {
  clientName: string;
  online: boolean;
  missingPatches: number;
  criticalMissingPatches: number;
  rebootRequired: boolean;
  stale: boolean;
};
type MerakiDevice = { clientName: string; status: string };
type M365User = { clientName: string; licensed: boolean };
type M365Mfa = { clientName: string; mfaStatus: "Enabled" | "Missing" | "Unknown" };
type License = {
  assignedUnits: number;
  availableUnits: number;
  isUnlimitedOrNotCounted: boolean;
};
type GoogleUser = {
  clientName: string;
  active: boolean;
  suspended: boolean;
  isEnrolledIn2Sv: boolean;
};

function valueOrUnavailable(value: number, source?: DataState) {
  return source === "live" || source === "partial" ? value : null;
}

export default function OverviewPage() {
  const { selectedClient, lastRefreshed } = useClient();
  const freshdesk = useApi<Ticket[]>("/api/freshdesk/tickets", lastRefreshed);
  const datto = useApi<DattoDevice[]>("/api/datto-rmm/devices", lastRefreshed);
  const meraki = useApi<MerakiDevice[]>("/api/meraki/devices", lastRefreshed);
  const m365Users = useApi<M365User[]>("/api/microsoft365/users", lastRefreshed);
  const m365Mfa = useApi<M365Mfa[]>("/api/microsoft365/mfa", lastRefreshed);
  const m365Licenses = useApi<License[]>("/api/microsoft365/licenses", lastRefreshed);
  const google = useApi<GoogleUser[]>("/api/google-workspace/users", lastRefreshed);

  const tickets = (freshdesk.payload?.data ?? []).filter((row) =>
    itemMatchesClient(row, selectedClient),
  );
  const dattoDevices = (datto.payload?.data ?? []).filter((row) =>
    itemMatchesClient(row, selectedClient),
  );
  const merakiDevices = (meraki.payload?.data ?? []).filter((row) =>
    itemMatchesClient(row, selectedClient),
  );
  const users = (m365Users.payload?.data ?? []).filter((row) =>
    itemMatchesClient(row, selectedClient),
  );
  const mfaRows = (m365Mfa.payload?.data ?? []).filter((row) =>
    itemMatchesClient(row, selectedClient),
  );
  const googleUsers = (google.payload?.data ?? []).filter((row) =>
    itemMatchesClient(row, selectedClient),
  );

  const unresolvedStatuses = [
    "Open",
    "Pending",
    "Waiting For Customer Response",
    "Waiting For 3rd Party",
    "Waiting On Agent",
  ];
  const openTickets = tickets.filter((ticket) => ticket.status === "Open").length;
  const unresolvedTickets = tickets.filter((ticket) =>
    unresolvedStatuses.includes(ticket.status),
  ).length;
  const missingPatchDevices = dattoDevices.filter((device) => device.missingPatches > 0).length;
  const rebootDevices = dattoDevices.filter((device) => device.rebootRequired).length;
  const offlineMeraki = merakiDevices.filter((device) => device.status !== "online").length;
  const licensedUsers = users.filter((user) => user.licensed).length;
  const unlicensedUsers = users.filter((user) => !user.licensed).length;
  const mfaMissing = mfaRows.filter((user) => user.mfaStatus === "Missing").length;
  const mfaEnabled = mfaRows.filter((user) => user.mfaStatus === "Enabled").length;
  const mfaUnknown = mfaRows.filter((user) => user.mfaStatus === "Unknown").length;
  const googleWithout2Fa = googleUsers.filter((user) => !user.isEnrolledIn2Sv).length;

  const assignedLicenseUnits = (m365Licenses.payload?.data ?? []).reduce(
    (sum, license) => sum + license.assignedUnits,
    0,
  );
  const availableLicenseUnits = (m365Licenses.payload?.data ?? []).reduce(
    (sum, license) =>
      license.isUnlimitedOrNotCounted ? sum : sum + license.availableUnits,
    0,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">Executive Overview</h1>
        <p className="mt-2 text-sm font-medium text-slate-600">
          High-level MSP operational health. Metrics only display as live when the backing API
          route returns live or partial data.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Open Tickets" value={valueOrUnavailable(openTickets, freshdesk.payload?.source)} state={freshdesk.payload?.source} />
        <MetricCard label="Unresolved Tickets" value={valueOrUnavailable(unresolvedTickets, freshdesk.payload?.source)} state={freshdesk.payload?.source} />
        <MetricCard label="Average Resolution Time" value={null} helper="Freshdesk resolution stats endpoint is not configured." />
        <MetricCard label="Total Endpoints" value={valueOrUnavailable(dattoDevices.length, datto.payload?.source)} state={datto.payload?.source} />
        <MetricCard label="Devices Missing Patches" value={valueOrUnavailable(missingPatchDevices, datto.payload?.source)} state={datto.payload?.source} />
        <MetricCard label="Devices Requiring Reboot" value={valueOrUnavailable(rebootDevices, datto.payload?.source)} state={datto.payload?.source} />
        <MetricCard label="Meraki Offline Devices" value={valueOrUnavailable(offlineMeraki, meraki.payload?.source)} state={meraki.payload?.source} />
        <MetricCard label="Microsoft 365 Users Without MFA" value={valueOrUnavailable(mfaMissing, m365Mfa.payload?.source)} state={m365Mfa.payload?.source} />
        <MetricCard label="Microsoft 365 Licensed Users" value={valueOrUnavailable(licensedUsers, m365Users.payload?.source)} state={m365Users.payload?.source} />
        <MetricCard label="Microsoft 365 Unlicensed Users" value={valueOrUnavailable(unlicensedUsers, m365Users.payload?.source)} state={m365Users.payload?.source} />
        <MetricCard label="Google Workspace Users Without 2-Step Verification" value={valueOrUnavailable(googleWithout2Fa, google.payload?.source)} state={google.payload?.source} />
        <MetricCard label="M365 Available License Units" value={valueOrUnavailable(availableLicenseUnits, m365Licenses.payload?.source)} state={m365Licenses.payload?.source} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Ticket status breakdown">
          <BreakdownBar
            segments={[
              { label: "Open", value: valueOrUnavailable(openTickets, freshdesk.payload?.source) as number | null, className: "bg-rose-500" },
              { label: "Pending", value: valueOrUnavailable(tickets.filter((ticket) => ticket.status === "Pending").length, freshdesk.payload?.source) as number | null, className: "bg-amber-500" },
              { label: "Resolved/Closed", value: valueOrUnavailable(tickets.filter((ticket) => ["Resolved", "Closed"].includes(ticket.status)).length, freshdesk.payload?.source) as number | null, className: "bg-emerald-500" },
            ]}
          />
        </SectionCard>
        <SectionCard title="Patch compliance">
          <BreakdownBar
            segments={[
              { label: "Compliant", value: valueOrUnavailable(dattoDevices.filter((device) => device.missingPatches === 0).length, datto.payload?.source) as number | null, className: "bg-emerald-500" },
              { label: "Missing patches", value: valueOrUnavailable(missingPatchDevices, datto.payload?.source) as number | null, className: "bg-amber-500" },
              { label: "Critical patches", value: valueOrUnavailable(dattoDevices.filter((device) => device.criticalMissingPatches > 0).length, datto.payload?.source) as number | null, className: "bg-rose-500" },
            ]}
          />
        </SectionCard>
        <SectionCard title="Meraki online/offline">
          <BreakdownBar
            segments={[
              { label: "Online", value: valueOrUnavailable(merakiDevices.filter((device) => device.status === "online").length, meraki.payload?.source) as number | null, className: "bg-emerald-500" },
              { label: "Offline", value: valueOrUnavailable(offlineMeraki, meraki.payload?.source) as number | null, className: "bg-rose-500" },
            ]}
          />
        </SectionCard>
        <SectionCard title="Microsoft 365 MFA coverage">
          <BreakdownBar
            segments={[
              { label: "Enabled", value: valueOrUnavailable(mfaEnabled, m365Mfa.payload?.source) as number | null, className: "bg-emerald-500" },
              { label: "Missing", value: valueOrUnavailable(mfaMissing, m365Mfa.payload?.source) as number | null, className: "bg-rose-500" },
              { label: "Unknown", value: valueOrUnavailable(mfaUnknown, m365Mfa.payload?.source) as number | null, className: "bg-slate-400" },
            ]}
          />
        </SectionCard>
        <SectionCard title="Microsoft 365 license usage">
          <BreakdownBar
            segments={[
              { label: "Assigned units", value: valueOrUnavailable(assignedLicenseUnits, m365Licenses.payload?.source) as number | null, className: "bg-blue-600" },
              { label: "Available units", value: valueOrUnavailable(availableLicenseUnits, m365Licenses.payload?.source) as number | null, className: "bg-emerald-500" },
            ]}
          />
        </SectionCard>
        <SectionCard title="Google Workspace 2FA coverage">
          <BreakdownBar
            segments={[
              { label: "Enabled", value: valueOrUnavailable(googleUsers.filter((user) => user.isEnrolledIn2Sv).length, google.payload?.source) as number | null, className: "bg-emerald-500" },
              { label: "Missing", value: valueOrUnavailable(googleWithout2Fa, google.payload?.source) as number | null, className: "bg-rose-500" },
            ]}
          />
        </SectionCard>
        <SectionCard title="Client health comparison" description="Risk indicators by available live data.">
          <MiniBarList
            items={[
              { label: "Unresolved tickets", value: valueOrUnavailable(unresolvedTickets, freshdesk.payload?.source) as number | null },
              { label: "Missing patch devices", value: valueOrUnavailable(missingPatchDevices, datto.payload?.source) as number | null },
              { label: "Offline Meraki devices", value: valueOrUnavailable(offlineMeraki, meraki.payload?.source) as number | null },
              { label: "MFA missing", value: valueOrUnavailable(mfaMissing, m365Mfa.payload?.source) as number | null },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
