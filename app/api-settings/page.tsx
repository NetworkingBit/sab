"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";
import { MetricCard, SectionCard } from "@/components/Card";
import { DataTable } from "@/components/Table";
import { useApi } from "@/components/useApi";
import { CLIENTS } from "@/lib/clients";
import type { IntegrationStatus, ToolType } from "@/lib/types";

const tools: ToolType[] = ["Microsoft 365", "Google Workspace", "Freshdesk", "Datto RMM", "Meraki"];

export default function ApiSettingsPage() {
  const integrationsApi = useApi<IntegrationStatus[]>("/api/integrations");
  const [displayName, setDisplayName] = useState("");
  const [clientName, setClientName] = useState("MCA");
  const [toolType, setToolType] = useState<ToolType>("Microsoft 365");
  const [saved, setSaved] = useState<IntegrationStatus[]>([]);

  const addLocalIntegration = () => {
    if (!displayName.trim()) return;
    setSaved((current) => [
      ...current,
      {
        displayName,
        clientName,
        toolType,
        status: "Not Configured",
        source: "Local",
        lastTested: null,
        lastSync: null,
        lastError: "Credentials must be configured in environment variables before testing.",
      },
    ]);
    setDisplayName("");
  };

  const rows = [...(integrationsApi.payload?.data ?? []), ...saved];
  const connected = rows.filter((row) => row.status === "Connected").length;
  const sample = rows.filter((row) => row.status === "Sample Data").length;
  const notConfigured = rows.filter((row) => row.status === "Not Configured").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-950">API Settings</h1>
        <p className="mt-2 text-sm font-medium text-slate-600">
          Register integrations by display name and client name. Secrets are never rendered in the
          browser or returned by API routes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Connected APIs" value={connected} />
        <MetricCard label="Sample Data APIs" value={sample} />
        <MetricCard label="Not Configured APIs" value={notConfigured} />
      </div>

      <SectionCard title="Add or map API integration" description="Each integration must be mapped to a client name.">
        <div className="grid gap-4 md:grid-cols-4">
          <label className="space-y-2">
            <span className="text-sm font-bold text-slate-700">Display Name</span>
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 shadow-sm"
              placeholder="Example: MCA Microsoft 365"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-bold text-slate-700">Client Name</span>
            <select
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 shadow-sm"
            >
              {CLIENTS.filter((client) => client !== "All Clients").map((client) => (
                <option key={client}>{client}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-sm font-bold text-slate-700">Tool Type</span>
            <select
              value={toolType}
              onChange={(event) => setToolType(event.target.value as ToolType)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 shadow-sm"
            >
              {tools.map((tool) => (
                <option key={tool}>{tool}</option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              onClick={addLocalIntegration}
              className="w-full rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow-sm hover:bg-blue-700"
            >
              Add Client API
            </button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Connected APIs">
        <DataTable
          rows={rows}
          columns={[
            { header: "Display Name", cell: (row) => <span className="font-bold">{row.displayName}</span> },
            { header: "Client Name", cell: (row) => row.clientName },
            { header: "Tool Type", cell: (row) => row.toolType },
            { header: "Status", cell: (row) => <Badge label={row.status} /> },
            { header: "Source", cell: (row) => row.source },
            { header: "Last Tested", cell: (row) => row.lastTested ?? "Not available" },
            { header: "Last Sync", cell: (row) => row.lastSync ?? "Not available" },
            { header: "Last Error", cell: (row) => row.lastError ?? "None" },
            {
              header: "Actions",
              cell: () => (
                <div className="flex gap-2">
                  <button className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold text-slate-800">
                    Test
                  </button>
                  <button className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold text-slate-800">
                    Sync
                  </button>
                </div>
              ),
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}
