import { NextResponse } from "next/server";
import { sampleDattoDevices } from "@/lib/sample-data";

export async function GET() {
  return NextResponse.json({
    ok: false,
    source: "sample",
    clientName: "All Clients",
    data: sampleDattoDevices,
    warning:
      "Datto RMM live endpoint is not fully implemented in this portal. Showing clearly labelled sample endpoint and patch data.",
    meta: {
      liveRouteImplemented: false,
    },
  });
}
