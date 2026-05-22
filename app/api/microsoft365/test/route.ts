import { NextResponse } from "next/server";
import { getGraphToken, getMicrosoft365Credentials, graphGet } from "@/lib/microsoft365";

export async function GET() {
  const credentials = getMicrosoft365Credentials();
  if (!credentials) {
    return NextResponse.json(
      {
        ok: false,
        source: "not_configured",
        clientName: "Not configured",
        error:
          "Microsoft 365 credentials are not configured. Set MICROSOFT_TENANT_ID, MICROSOFT_CLIENT_ID, and MICROSOFT_CLIENT_SECRET.",
      },
      { status: 200 },
    );
  }

  try {
    const token = await getGraphToken(credentials);
    const organization = await graphGet<{ value?: unknown[] }>(token, "/v1.0/organization");

    return NextResponse.json({
      ok: true,
      source: "live",
      clientName: credentials.clientName,
      displayName: credentials.displayName,
      message: "Microsoft Graph connection succeeded.",
      organization: organization.value?.[0] ?? null,
      testedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        source: "error",
        clientName: credentials.clientName,
        displayName: credentials.displayName,
        error: error instanceof Error ? error.message : "Microsoft Graph connection failed.",
        testedAt: new Date().toISOString(),
      },
      { status: 200 },
    );
  }
}
