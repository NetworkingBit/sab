"use client";

import { Badge } from "@/components/Badge";
import { MetricCard, SectionCard } from "@/components/Card";
import { DataTable } from "@/components/Table";
import { useClient } from "@/components/ClientContext";
import { useApi } from "@/components/useApi";
import { CLIENTS, itemMatchesClient } from "@/lib/clients";
import type { DataState, StatusLevel } from "@/lib/types";

type Ticket = { client: string; status: string };
type DattoDevice = { clientName: string; missingPatches: number; rebootRequired: boolean };
type MerakiDevice = { clientName: string; status: string };
type MfaRow = { clientName: string; mfaStatus: "Enabled" | "Missing" | "Unknown" };
type M365User = { clientName: string; licensed: boolean };
type GoogleUser = { clientName: string; isEnrolledIn2Sv: boolean };

function available(value: number, source?: DataState) {
  return source === "live" || source === "partial" ? value : null;
}

function statusFor(values: (number | null)[]): StatusLevel {
  if (values.every((value) => value === null)) {
    return "Not available";
  }
  const totalRisk = values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  if (totalRisk >= 10) return "Critical";
  if (totalRisk > 0) return "Needs Review";
  return "Healthy";
}

export default function ClientDashboardPage() {
  const { selectedClient, lastRefreshed } = useClient();
  const freshdesk = useApi<Ticket[]>("/api/freshdesk/tickets", lastRefreshed);
  const datto = useApi<DattoDevice[]>("/api/datto-rmm/devices", lastRefreshed);
  const meraki = useApi<MerakiDevice[]>("/api/meraki/devices", lastRefreshed);
  const mfa = useApi<MfaRow[]>("/api/microsoft365/mfa", lastRefreshed);
  const users = useApi<M365User[]>("/api/microsoft365/users", lastRefreshed);
  const google = useApi<GoogleUser[]>("/api/google-workspace/users", lastRefreshed);

  const rows = CLIENTS.filter((client) => client !== "All Clients").map((client) => {
    const tickets = (freshdesk.payload?.data ?? []).filter((row) =>
      itemMatchesClient(row, client),
    );
    const dattoRows = (datto.payload?.data ?? []).filter((row) => itemMatchesClient(row, client));
    const merakiRows = (meraki.payload?.data ?? []).filter((row) =>
      itemMatchesClient(row, client),
    );
    const mfaRows = (mfa.payload?.data ?? []).filter((row) => itemMatchesClient(row, client));
    const m365Rows = (users.payload?.data ?? []).filter((row) => itemMatchesClient(row, client));
    const googleRows = (google.payload?.data ?? []).filter((row) => itemMatchesClient(row, client));
    const unresolved = tickets.filter((ticket) =>
      ["Open", "Pending", "Waiting For Customer Response", "Waiting For 3rd Party", "Waiting On Agent"].includes(ticket.status),
    ).length;
    const missingPatches = dattoRows.filter((device) => device.missingPatches > 0).length;
    const rebootRequired = dattoRows.filter((device) => device.rebootRequired).length;
    const offlineMeraki = merakiRows.filter((device) => device.status !== "online").length;
    const mfaMissing = mfaRows.filter((row) => row.mfaStatus === "Missing").length;
    const unlicensed = m365Rows.filter((row) => !row.licensed).length;
    const googleMissing = googleRows.filter((row) => !row.isEnrolledIn2Sv).length;
    const riskValues = [
      available(unresolved, freshdesk.payload?.source),
      available(missingPatches, datto.payload?.source),
      available(offlineMeraki, meraki.payload?.source),
      available(mfaMissing, mfa.payload?.source),
      available(unlicensed, users.payload?.source),
      available(googleMissing, google.payload?.source),
    ];

    return {
      client,
      openTickets: available(tickets.filter((ticket) => ticket.status === "Open").length, freshdesk.payload?.source),
      unresolvedTickets: available(unresolved, freshdesk.payload?.source),
      missingPatches: available(missingPatches, datto.payload?.source),
      rebootRequired: available(rebootRequired, datto.payload?.source),
      offlineMeraki: available(offlineMeraki, meraki.payload?.source),
      mfaMissing: available(mfaMissing, mfa.payload?.source),
      unlicensed: available(unlicensed, users.payload?.source),
      googleMissing: available(googleMissing, google.payload?.source),
      status: statusFor(riskValues),
    };
  });

  if (selectedClient === "All Clients") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">Client Dashboard</h1>
          <p className="mt-2 text-sm font-medium text-slate-600">
            Cross-client comparison using available live data. Missing integrations show Not
            available.
          </p>
        </div>
        <SectionCard title="Client comparison table">
          <DataTable
            rows={rows}
            columns={[
              { header: "Client", cell: (row) => <span className="font-bold">{row.client}</span> },
              { header: "Open Tickets", cell: (row) => row.openTickets ?? "Not available" },
              { header: "Unresolved Tickets", cell: (row) => row.unresolvedTickets ?? "Not available" },
              { header: "Missing Patches", cell: (row) => row.missingPatches ?? "Not available" },
              { header: "Reboot Required", cell: (row) => row.rebootRequired ?? "Not available" },
              { header: "Offline Meraki Devices", cell: (row) => row.offlineMeraki ?? "Not available" },
              { header: "M365 Users Without MFA", cell: (row) => row.mfaMissing ?? "Not available" },
              { header: "M365 Unlicensed Users", cell: (row) => row.unlicensed ?? "Not available" },
              { header: "Google Users Without 2FA", cell: (row) => row.googleMissing ?? "Not available" },
              { header: "Overall Status", cell: (row) => <Badge label={row.status} /> },
            ]}
          />
        </SectionCard>
      </div>
    );
  }

  const clientRow = rows.find((row) => row.client === selectedClient) ?? rows[0];
  const risks = [
    ["Unresolved tickets", clientRow.unresolvedTickets],
    ["Devices missing patches", clientRow.missingPatches],
    ["Reboot required", clientRow.rebootRequired],
    ["Offline Meraki devices", clientRow.offlineMeraki],
    ["M365 users without MFA", clientRow.mfaMissing],
    ["M365 unlicensed users", clientRow.unlicensed],
    ["Google users without 2FA", clientRow.googleMissing],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">{selectedClient}</h1>
          <p className="mt-2 text-sm font-medium text-slate-600">
            Complete operational view for the selected client.
          </p>
        </div>
        <Badge label={clientRow.status} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Open Tickets" value={clientRow.openTickets} state={freshdesk.payload?.source} />
        <MetricCard label="Unresolved Tickets" value={clientRow.unresolvedTickets} state={freshdesk.payload?.source} />
        <MetricCard label="Devices Missing Patches" value={clientRow.missingPatches} state={datto.payload?.source} />
        <MetricCard label="Devices Requiring Reboot" value={clientRow.rebootRequired} state={datto.payload?.source} />
        <MetricCard label="Offline Meraki Devices" value={clientRow.offlineMeraki} state={meraki.payload?.source} />
        <MetricCard label="M365 Users Without MFA" value={clientRow.mfaMissing} state={mfa.payload?.source} />
        <MetricCard label="M365 Unlicensed Users" value={clientRow.unlicensed} state={users.payload?.source} />
        <MetricCard label="Google Users Without 2FA" value={clientRow.googleMissing} state={google.payload?.source} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {["Ticket summary", "Endpoint patch summary", "Meraki network summary", "Microsoft 365 security summary", "Google Workspace security summary"].map((title) => (
          <SectionCard key={title} title={title}>
            <p className="text-sm font-medium text-slate-700">
              Data is filtered to {selectedClient}. Metrics show Not available when live data is not
              available for this integration.
            </p>
          </SectionCard>
        ))}
        <SectionCard title="Open risks / action items">
          <ul className="space-y-3">
            {risks.map(([label, value]) => (
              <li key={label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="font-semibold text-slate-800">{label}</span>
                <span className="font-bold text-slate-950">{value ?? "Not available"}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
