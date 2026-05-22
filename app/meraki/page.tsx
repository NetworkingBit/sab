"use client";

import { Badge } from "@/components/Badge";
import { BreakdownBar, MiniBarList } from "@/components/Charts";
import { MetricCard, SectionCard } from "@/components/Card";
import { DataTable } from "@/components/Table";
import { useClient } from "@/components/ClientContext";
import { useApi } from "@/components/useApi";
import { itemMatchesClient } from "@/lib/clients";
import { dateTime } from "@/lib/format";

type Device = {
  clientName: string;
  deviceName: string;
  network: string;
  model: string;
  serial: string;
  mac: string;
  firmware: string;
  status: string;
  lastReportedAt: string | null;
};

export default function MerakiPage() {
  const { selectedClient, lastRefreshed } = useClient();
  const devicesApi = useApi<Device[]>("/api/meraki/devices", lastRefreshed);
  const devices = (devicesApi.payload?.data ?? []).filter((device) =>
    itemMatchesClient(device, selectedClient),
  );
  const online = devices.filter((device) => device.status === "online").length;
  const offline = devices.filter((device) => device.status !== "online").length;
  const modelCounts = Array.from(
    devices.reduce((map, device) => {
      map.set(device.model, (map.get(device.model) ?? 0) + 1);
      return map;
    }, new Map<string, number>()),
  ).map(([label, value]) => ({ label, value }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">Meraki</h1>
          <p className="mt-2 text-sm font-medium text-slate-600">
            Network device health with strong text contrast and no faded table rows.
          </p>
        </div>
        {devicesApi.payload?.source ? <Badge label={devicesApi.payload.source} /> : null}
      </div>

      {devicesApi.payload?.warning ? (
        <SectionCard title="Meraki data warning">
          <p className="font-semibold text-amber-800">{devicesApi.payload.warning}</p>
        </SectionCard>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total Devices" value={devices.length} state={devicesApi.payload?.source} />
        <MetricCard label="Online Devices" value={online} state={devicesApi.payload?.source} />
        <MetricCard label="Offline Devices" value={offline} state={devicesApi.payload?.source} />
        <MetricCard label="Devices by Model" value={modelCounts.length} state={devicesApi.payload?.source} />
        <MetricCard label="Network Health Summary" value={offline === 0 ? "Healthy" : "Needs Review"} state={devicesApi.payload?.source} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Online / offline">
          <BreakdownBar
            segments={[
              { label: "Online", value: online, className: "bg-emerald-500" },
              { label: "Offline", value: offline, className: "bg-rose-500" },
            ]}
          />
        </SectionCard>
        <SectionCard title="Devices by model">
          <MiniBarList items={modelCounts} />
        </SectionCard>
      </div>

      <SectionCard title="Meraki devices">
        <DataTable
          rows={devices}
          columns={[
            { header: "Client", cell: (row) => row.clientName },
            { header: "Device Name", cell: (row) => row.deviceName },
            { header: "Network", cell: (row) => row.network },
            { header: "Model", cell: (row) => row.model },
            { header: "Serial", cell: (row) => row.serial },
            { header: "MAC", cell: (row) => row.mac },
            { header: "Firmware", cell: (row) => row.firmware },
            { header: "Status", cell: (row) => <Badge label={row.status === "online" ? "Healthy" : "Critical"} /> },
            { header: "Last Reported At", cell: (row) => dateTime(row.lastReportedAt) },
          ]}
        />
      </SectionCard>
    </div>
  );
}
