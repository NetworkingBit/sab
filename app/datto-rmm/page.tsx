"use client";

import { Badge } from "@/components/Badge";
import { BreakdownBar } from "@/components/Charts";
import { MetricCard, SectionCard } from "@/components/Card";
import { DataTable } from "@/components/Table";
import { useClient } from "@/components/ClientContext";
import { useApi } from "@/components/useApi";
import { itemMatchesClient } from "@/lib/clients";
import { dateTime, formatPercent } from "@/lib/format";

type Device = {
  clientName: string;
  deviceName: string;
  online: boolean;
  missingPatches: number;
  criticalMissingPatches: number;
  rebootRequired: boolean;
  lastSeen: string;
  stale: boolean;
};

export default function DattoRmmPage() {
  const { selectedClient, lastRefreshed } = useClient();
  const devicesApi = useApi<Device[]>("/api/datto-rmm/devices", lastRefreshed);
  const devices = (devicesApi.payload?.data ?? []).filter((device) =>
    itemMatchesClient(device, selectedClient),
  );
  const online = devices.filter((device) => device.online).length;
  const offline = devices.filter((device) => !device.online).length;
  const missingPatches = devices.filter((device) => device.missingPatches > 0).length;
  const criticalMissingPatches = devices.filter((device) => device.criticalMissingPatches > 0).length;
  const rebootRequired = devices.filter((device) => device.rebootRequired).length;
  const stale = devices.filter((device) => device.stale).length;
  const patchCompliance =
    devices.length === 0 ? null : ((devices.length - missingPatches) / devices.length) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">Datto RMM</h1>
          <p className="mt-2 text-sm font-medium text-slate-600">
            Endpoint and patch-focused dashboard. Live API is marked as sample until fully
            implemented.
          </p>
        </div>
        {devicesApi.payload?.source ? <Badge label={devicesApi.payload.source} /> : null}
      </div>

      {devicesApi.payload?.warning ? (
        <SectionCard title="Datto RMM data warning">
          <p className="font-semibold text-amber-800">{devicesApi.payload.warning}</p>
        </SectionCard>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Endpoints" value={devices.length} state={devicesApi.payload?.source} />
        <MetricCard label="Online Endpoints" value={online} state={devicesApi.payload?.source} />
        <MetricCard label="Offline Endpoints" value={offline} state={devicesApi.payload?.source} />
        <MetricCard label="Devices Missing Patches" value={missingPatches} state={devicesApi.payload?.source} />
        <MetricCard label="Critical Missing Patches" value={criticalMissingPatches} state={devicesApi.payload?.source} />
        <MetricCard label="Devices Requiring Reboot" value={rebootRequired} state={devicesApi.payload?.source} />
        <MetricCard label="Patch Compliance %" value={formatPercent(patchCompliance)} state={devicesApi.payload?.source} />
        <MetricCard label="Stale Devices" value={stale} state={devicesApi.payload?.source} />
      </div>

      <SectionCard title="Patch compliance summary">
        <BreakdownBar
          segments={[
            { label: "Compliant", value: devices.length - missingPatches, className: "bg-emerald-500" },
            { label: "Missing patches", value: missingPatches, className: "bg-amber-500" },
            { label: "Critical missing patches", value: criticalMissingPatches, className: "bg-rose-500" },
          ]}
        />
      </SectionCard>

      <SectionCard title="Endpoint inventory">
        <DataTable
          rows={devices}
          columns={[
            { header: "Client", cell: (row) => row.clientName },
            { header: "Device", cell: (row) => row.deviceName },
            { header: "Status", cell: (row) => (row.online ? "Online" : "Offline") },
            { header: "Missing Patches", cell: (row) => row.missingPatches },
            { header: "Critical Missing", cell: (row) => row.criticalMissingPatches },
            { header: "Reboot Required", cell: (row) => (row.rebootRequired ? "Yes" : "No") },
            { header: "Stale", cell: (row) => (row.stale ? "Yes" : "No") },
            { header: "Last Seen", cell: (row) => dateTime(row.lastSeen) },
          ]}
        />
      </SectionCard>
    </div>
  );
}
