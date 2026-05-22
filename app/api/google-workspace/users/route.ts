import { NextResponse } from "next/server";
import { sampleGoogleUsers } from "@/lib/sample-data";

export async function GET() {
  return NextResponse.json({
    ok: false,
    source: "sample",
    clientName: "All Clients",
    data: sampleGoogleUsers,
    warning:
      "Google Workspace API is not configured in this portal. Showing clearly labelled sample security data.",
    meta: {
      configured: false,
    },
  });
}
