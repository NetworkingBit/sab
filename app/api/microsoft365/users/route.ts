import { NextResponse } from "next/server";
import {
  buildLicenseNameMap,
  getGraphToken,
  getMicrosoft365Credentials,
  graphGetCollection,
  type GraphSubscribedSku,
  type GraphUser,
  normalizeLicenses,
  normalizeUser,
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
    const [users, skus] = await Promise.all([
      graphGetCollection<GraphUser>(
        token,
        "/v1.0/users?$select=id,displayName,userPrincipalName,accountEnabled,assignedLicenses,userType",
      ),
      graphGetCollection<GraphSubscribedSku>(token, "/v1.0/subscribedSkus"),
    ]);
    const licenses = normalizeLicenses(skus);
    const licenseMap = buildLicenseNameMap(licenses);
    const normalizedUsers = users.map((user) =>
      normalizeUser(user, licenseMap, credentials.clientName),
    );
    const unmappedSkuIds = new Set<string>();

    for (const user of users) {
      for (const assignedLicense of user.assignedLicenses ?? []) {
        if (!licenseMap.has(assignedLicense.skuId.toLowerCase())) {
          unmappedSkuIds.add(assignedLicense.skuId);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      source: "live",
      clientName: credentials.clientName,
      data: normalizedUsers,
      meta: {
        totalUsersPulled: normalizedUsers.length,
        licensedUsers: normalizedUsers.filter((user) => user.licensed).length,
        unlicensedUsers: normalizedUsers.filter((user) => !user.licensed).length,
        licenseMapEntries: licenseMap.size,
        unmappedSkuIds: Array.from(unmappedSkuIds),
      },
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      source: "error",
      clientName: credentials.clientName,
      data: [],
      error: error instanceof Error ? error.message : "Unable to load Microsoft 365 users.",
    });
  }
}
