import { NextResponse } from "next/server";
import type { IntegrationStatus } from "@/lib/types";

function configured(value: string | undefined) {
  return Boolean(value && value.trim().length > 0);
}

export async function GET() {
  const now = new Date().toISOString();
  const rows: IntegrationStatus[] = [
    {
      displayName: process.env.MICROSOFT_365_DISPLAY_NAME ?? "Microsoft 365 Tenant",
      clientName: process.env.MICROSOFT_365_CLIENT_NAME ?? "MCA",
      toolType: "Microsoft 365",
      status:
        configured(process.env.MICROSOFT_TENANT_ID ?? process.env.MS_TENANT_ID) &&
        configured(process.env.MICROSOFT_CLIENT_ID ?? process.env.MS_CLIENT_ID) &&
        configured(process.env.MICROSOFT_CLIENT_SECRET ?? process.env.MS_CLIENT_SECRET)
          ? "Connected"
          : "Not Configured",
      source: "Environment",
      lastTested: null,
      lastSync: null,
      lastError: null,
    },
    {
      displayName: process.env.GOOGLE_WORKSPACE_DISPLAY_NAME ?? "Google Workspace",
      clientName: process.env.GOOGLE_WORKSPACE_CLIENT_NAME ?? "All Clients",
      toolType: "Google Workspace",
      status: "Sample Data",
      source: "Sample",
      lastTested: null,
      lastSync: null,
      lastError: "Google Workspace live API is not configured.",
    },
    {
      displayName: process.env.FRESHDESK_DISPLAY_NAME ?? "Freshdesk",
      clientName: process.env.FRESHDESK_CLIENT_NAME ?? "All Clients",
      toolType: "Freshdesk",
      status:
        configured(process.env.FRESHDESK_DOMAIN) && configured(process.env.FRESHDESK_API_KEY)
          ? "Connected"
          : "Sample Data",
      source: configured(process.env.FRESHDESK_DOMAIN) ? "Environment" : "Sample",
      lastTested: null,
      lastSync: null,
      lastError: configured(process.env.FRESHDESK_DOMAIN) ? null : "Freshdesk API is not configured.",
    },
    {
      displayName: process.env.DATTO_RMM_DISPLAY_NAME ?? "Datto RMM",
      clientName: process.env.DATTO_RMM_CLIENT_NAME ?? "All Clients",
      toolType: "Datto RMM",
      status: "Sample Data",
      source: "Sample",
      lastTested: null,
      lastSync: null,
      lastError: "Datto RMM live route is not fully implemented.",
    },
    {
      displayName: process.env.MERAKI_DISPLAY_NAME ?? "Meraki",
      clientName: process.env.MERAKI_CLIENT_NAME ?? "All Clients",
      toolType: "Meraki",
      status:
        configured(process.env.MERAKI_API_KEY) && configured(process.env.MERAKI_ORGANIZATION_ID)
          ? "Connected"
          : "Sample Data",
      source: configured(process.env.MERAKI_API_KEY) ? "Environment" : "Sample",
      lastTested: null,
      lastSync: null,
      lastError: configured(process.env.MERAKI_API_KEY) ? null : "Meraki API is not configured.",
    },
  ];

  return NextResponse.json({
    ok: true,
    source: "live",
    clientName: "All Clients",
    data: rows,
    meta: { generatedAt: now },
  });
}
