import { NextResponse } from "next/server";
import {
  getGraphToken,
  getMicrosoft365Credentials,
  graphGetCollection,
  type GraphSubscribedSku,
  normalizeLicenses,
} from "@/lib/microsoft365";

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
    const skus = await graphGetCollection<GraphSubscribedSku>(token, "/v1.0/subscribedSkus");
    const licenses = normalizeLicenses(skus);

    return NextResponse.json({
      ok: true,
      source: "live",
      clientName: credentials.clientName,
      data: licenses,
      meta: {
        subscribedSkusPulled: licenses.length,
        assignedLicenseUnits: licenses.reduce((sum, license) => sum + license.assignedUnits, 0),
        availableLicenseUnits: licenses.reduce(
          (sum, license) =>
            license.isUnlimitedOrNotCounted ? sum : sum + license.availableUnits,
          0,
        ),
        unlimitedOrNotCountedSkus: licenses
          .filter((license) => license.isUnlimitedOrNotCounted)
          .map((license) => license.skuPartNumber),
      },
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      source: "error",
      clientName: credentials.clientName,
      data: [],
      error: error instanceof Error ? error.message : "Unable to load Microsoft 365 licenses.",
    });
  }
}
