import { NextResponse } from "next/server";
import {
  getGraphToken,
  getMicrosoft365Credentials,
  graphGetCollection,
} from "@/lib/microsoft365";

type DirectoryRole = {
  id: string;
  displayName?: string;
};

type RoleMember = {
  id: string;
  displayName?: string;
  userPrincipalName?: string;
  accountEnabled?: boolean;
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
    const roles = await graphGetCollection<DirectoryRole>(token, "/v1.0/directoryRoles");
    const members = (
      await Promise.all(
        roles.map(async (role) => {
          const roleMembers = await graphGetCollection<RoleMember>(
            token,
            `/v1.0/directoryRoles/${encodeURIComponent(role.id)}/members`,
          );

          return roleMembers.map((member) => ({
            roleName: role.displayName ?? "Not available",
            userPrincipalName: member.userPrincipalName ?? "Not available",
            displayName: member.displayName ?? "Not available",
            accountEnabled: Boolean(member.accountEnabled),
            clientName: credentials.clientName,
          }));
        }),
      )
    ).flat();

    return NextResponse.json({
      ok: true,
      source: "live",
      clientName: credentials.clientName,
      data: members,
      meta: {
        rolesPulled: roles.length,
        roleMembersPulled: members.length,
      },
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      source: "error",
      clientName: credentials.clientName,
      data: [],
      error: error instanceof Error ? error.message : "Unable to load directory roles.",
    });
  }
}
