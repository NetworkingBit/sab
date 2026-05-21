import { NextResponse } from "next/server";
import { sampleMerakiDevices } from "@/lib/sample-data";

type MerakiStatus = {
  name?: string;
  networkId?: string;
  model?: string;
  serial?: string;
  mac?: string;
  firmware?: string;
  status?: string;
  lastReportedAt?: string;
};

export async function GET() {
  const apiKey = process.env.MERAKI_API_KEY;
  const organizationId = process.env.MERAKI_ORGANIZATION_ID;
  const clientName = process.env.MERAKI_CLIENT_NAME ?? "All Clients";

  if (!apiKey || !organizationId) {
    return NextResponse.json({
      ok: false,
      source: "sample",
      clientName,
      data: sampleMerakiDevices,
      warning:
        "Meraki API is not configured. Showing clearly labelled sample Meraki devices.",
    });
  }

  try {
    const response = await fetch(
      `https://api.meraki.com/api/v1/organizations/${organizationId}/devices/statuses`,
      {
        headers: {
          "X-Cisco-Meraki-API-Key": apiKey,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`Meraki request failed: HTTP ${response.status}`);
    }

    const devices = (await response.json()) as MerakiStatus[];
    return NextResponse.json({
      ok: true,
      source: "live",
      clientName,
      data: devices.map((device) => ({
        clientName,
        deviceName: device.name ?? "Not available",
        network: device.networkId ?? "Not available",
        model: device.model ?? "Not available",
        serial: device.serial ?? "Not available",
        mac: device.mac ?? "Not available",
        firmware: device.firmware ?? "Not available",
        status: device.status ?? "Not available",
        lastReportedAt: device.lastReportedAt ?? null,
      })),
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      source: "sample",
      clientName,
      data: sampleMerakiDevices,
      warning:
        error instanceof Error
          ? `${error.message}. Showing clearly labelled sample Meraki devices.`
          : "Meraki API failed. Showing clearly labelled sample Meraki devices.",
    });
  }
}
