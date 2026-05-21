import { NextResponse } from "next/server";
import {
  getGraphToken,
  getMicrosoft365Credentials,
  graphGet,
  graphGetCollection,
  isStrongAuthenticationMethod,
  type GraphUser,
} from "@/lib/microsoft365";

type MfaStatus = "Enabled" | "Missing" | "Unknown";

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
    const users = await graphGetCollection<GraphUser>(
      token,
      "/v1.0/users?$select=id,displayName,userPrincipalName,accountEnabled,assignedLicenses,userType",
    );
    const warnings: string[] = [];
    const results = await Promise.all(
      users.map(async (user) => {
        let mfaStatus: MfaStatus = "Unknown";
        let methods: string[] = [];
        let warning: string | undefined;

        try {
          const payload = await graphGet<{ value?: { "@odata.type"?: string }[] }>(
            token,
            `/v1.0/users/${encodeURIComponent(user.id)}/authentication/methods`,
          );
          methods = (payload.value ?? []).map((method) => method["@odata.type"] ?? "Unknown");
          mfaStatus = (payload.value ?? []).some(isStrongAuthenticationMethod)
            ? "Enabled"
            : "Missing";
        } catch (error) {
          warning =
            error instanceof Error
              ? error.message
              : "Unable to inspect authentication methods for this user.";
          warnings.push(`${user.userPrincipalName ?? user.id}: ${warning}`);
        }

        return {
          id: user.id,
          displayName: user.displayName ?? "Not available",
          userPrincipalName: user.userPrincipalName ?? "Not available",
          accountEnabled: Boolean(user.accountEnabled),
          userType: user.userType ?? "Unknown",
          mfaStatus,
          methods,
          warning,
          clientName: credentials.clientName,
        };
      }),
    );

    return NextResponse.json({
      ok: true,
      source: warnings.length > 0 ? "partial" : "live",
      clientName: credentials.clientName,
      data: results,
      warnings,
      meta: {
        totalUsersProcessed: results.length,
        mfaEnabled: results.filter((user) => user.mfaStatus === "Enabled").length,
        mfaMissing: results.filter((user) => user.mfaStatus === "Missing").length,
        mfaUnknown: results.filter((user) => user.mfaStatus === "Unknown").length,
      },
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      source: "error",
      clientName: credentials.clientName,
      data: [],
      error: error instanceof Error ? error.message : "Unable to load Microsoft 365 MFA status.",
    });
  }
}
