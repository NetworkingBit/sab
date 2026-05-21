import { NextResponse } from "next/server";
import {
  getGraphToken,
  getMicrosoft365Credentials,
  graphGetCollection,
} from "@/lib/microsoft365";

type ConditionalAccessPolicy = {
  id: string;
  displayName?: string;
  state?: string;
  grantControls?: {
    operator?: string;
    builtInControls?: string[];
    customAuthenticationFactors?: string[];
    termsOfUse?: string[];
  };
  sessionControls?: Record<string, unknown>;
  createdDateTime?: string;
  modifiedDateTime?: string;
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
    const policies = await graphGetCollection<ConditionalAccessPolicy>(
      token,
      "/v1.0/identity/conditionalAccess/policies",
    );

    return NextResponse.json({
      ok: true,
      source: "live",
      clientName: credentials.clientName,
      data: policies.map((policy) => ({
        id: policy.id,
        policyName: policy.displayName ?? "Not available",
        state: policy.state ?? "Not available",
        grantControls:
          policy.grantControls?.builtInControls?.join(", ") ??
          policy.grantControls?.operator ??
          "Not available",
        sessionControls:
          policy.sessionControls && Object.keys(policy.sessionControls).length > 0
            ? Object.keys(policy.sessionControls).join(", ")
            : "Not available",
        created: policy.createdDateTime ?? null,
        modified: policy.modifiedDateTime ?? null,
        clientName: credentials.clientName,
      })),
      meta: {
        policiesPulled: policies.length,
      },
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      source: "error",
      clientName: credentials.clientName,
      data: [],
      error:
        error instanceof Error
          ? error.message
          : "Unable to load Conditional Access policies.",
    });
  }
}
