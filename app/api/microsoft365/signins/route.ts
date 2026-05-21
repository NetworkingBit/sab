import { NextResponse } from "next/server";
import {
  getGraphToken,
  getMicrosoft365Credentials,
  graphGetCollection,
} from "@/lib/microsoft365";

type GraphSignIn = {
  userPrincipalName?: string;
  userDisplayName?: string;
  appDisplayName?: string;
  ipAddress?: string;
  location?: {
    city?: string;
    state?: string;
    countryOrRegion?: string;
  };
  status?: {
    errorCode?: number;
    failureReason?: string;
  };
  conditionalAccessStatus?: string;
  createdDateTime?: string;
  clientAppUsed?: string;
};

export async function GET() {
  const credentials = getMicrosoft365Credentials();
  if (!credentials) {
    return NextResponse.json({
      ok: false,
      source: "not_configured",
      clientName: "Not configured",
      data: [],
      error:
        "Microsoft 365 credentials are not configured. Set MICROSOFT_TENANT_ID, MICROSOFT_CLIENT_ID, and MICROSOFT_CLIENT_SECRET.",
    });
  }

  try {
    const token = await getGraphToken(credentials);
    const signIns = await graphGetCollection<GraphSignIn>(
      token,
      "/v1.0/auditLogs/signIns?$top=100",
    );
    const failedSignIns = signIns
      .filter((signIn) => (signIn.status?.errorCode ?? 0) !== 0)
      .map((signIn) => ({
        userPrincipalName: signIn.userPrincipalName ?? "Not available",
        userDisplayName: signIn.userDisplayName ?? "Not available",
        appDisplayName: signIn.appDisplayName ?? "Not available",
        ipAddress: signIn.ipAddress ?? "Not available",
        location: [
          signIn.location?.city,
          signIn.location?.state,
          signIn.location?.countryOrRegion,
        ]
          .filter(Boolean)
          .join(", "),
        errorCode: signIn.status?.errorCode ?? null,
        failureReason: signIn.status?.failureReason ?? "Not available",
        conditionalAccessStatus: signIn.conditionalAccessStatus ?? "Not available",
        createdDateTime: signIn.createdDateTime ?? null,
        clientAppUsed: signIn.clientAppUsed ?? "Not available",
        clientName: credentials.clientName,
      }));

    return NextResponse.json({
      ok: true,
      source: "live",
      clientName: credentials.clientName,
      data: failedSignIns,
      meta: {
        totalSignInsPulled: signIns.length,
        failedSignIns: failedSignIns.length,
      },
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load sign-in failures.";
    const permissionWarning =
      message.includes("Authorization_RequestDenied") ||
      message.includes("Forbidden") ||
      message.includes("HTTP 403")
        ? "Sign-in logs require AuditLog.Read.All application permission and admin consent."
        : message;

    return NextResponse.json({
      ok: false,
      source: "error",
      clientName: credentials.clientName,
      data: [],
      error: permissionWarning,
    });
  }
}
