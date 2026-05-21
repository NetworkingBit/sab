"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/Badge";
import { BreakdownBar } from "@/components/Charts";
import { MetricCard, SectionCard } from "@/components/Card";
import { DataTable } from "@/components/Table";
import { useClient } from "@/components/ClientContext";
import { useApi } from "@/components/useApi";
import { itemMatchesClient } from "@/lib/clients";
import { dateTime } from "@/lib/format";

type User = {
  id: string;
  displayName: string;
  userPrincipalName: string;
  accountEnabled: boolean;
  licensed: boolean;
  licenseStatus: string;
  assignedLicenseNames: string[];
  assignedLicenseCount: number;
  clientName: string;
};
type License = {
  skuId: string;
  skuPartNumber: string;
  friendlyName: string;
  enabledUnits: number;
  assignedUnits: number;
  availableDisplay: string;
  warningUnits: number;
  suspendedUnits: number;
  usagePercent: number;
  isUnlimitedOrNotCounted: boolean;
};
type Mfa = {
  id: string;
  userPrincipalName: string;
  displayName: string;
  accountEnabled: boolean;
  mfaStatus: "Enabled" | "Missing" | "Unknown";
  clientName: string;
};
type SignInFailure = {
  userPrincipalName: string;
  userDisplayName: string;
  appDisplayName: string;
  ipAddress: string;
  location: string;
  failureReason: string;
  conditionalAccessStatus: string;
  createdDateTime: string | null;
};
type Policy = {
  policyName: string;
  state: string;
  grantControls: string;
  sessionControls: string;
  created: string | null;
  modified: string | null;
};
type Role = {
  userPrincipalName: string;
  displayName: string;
  roleName: string;
  accountEnabled: boolean;
};

const tabs = [
  "Summary",
  "Users",
  "MFA",
  "Sign-in Failures",
  "Conditional Access",
  "Admin Roles",
  "Licenses",
  "Sync Debug",
] as const;

function liveValue(value: number, source?: string) {
  return source === "live" || source === "partial" ? value : null;
}

function LicenseBadges({ licenses }: { licenses: string[] }) {
  if (licenses.length === 0) {
    return <Badge label="Unlicensed" />;
  }

  const visible = licenses.slice(0, 2);
  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((license) => (
        <span
          key={license}
          className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800 ring-1 ring-blue-200"
        >
          {license}
        </span>
      ))}
      {licenses.length > 2 ? (
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
          +{licenses.length - 2} more
        </span>
      ) : null}
    </div>
  );
}

export default function Microsoft365Page() {
  const { selectedClient, lastRefreshed } = useClient();
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Summary");
  const usersApi = useApi<User[]>("/api/microsoft365/users", lastRefreshed);
  const licensesApi = useApi<License[]>("/api/microsoft365/licenses", lastRefreshed);
  const mfaApi = useApi<Mfa[]>("/api/microsoft365/mfa", lastRefreshed);
  const signinsApi = useApi<SignInFailure[]>("/api/microsoft365/signins", lastRefreshed);
  const caApi = useApi<Policy[]>("/api/microsoft365/conditionalaccess", lastRefreshed);
  const rolesApi = useApi<Role[]>("/api/microsoft365/roles", lastRefreshed);
  const testApi = useApi<Record<string, never>>("/api/microsoft365/test", lastRefreshed);

  const users = useMemo(
    () => (usersApi.payload?.data ?? []).filter((row) => itemMatchesClient(row, selectedClient)),
    [usersApi.payload, selectedClient],
  );
  const mfaRows = useMemo(
    () => (mfaApi.payload?.data ?? []).filter((row) => itemMatchesClient(row, selectedClient)),
    [mfaApi.payload, selectedClient],
  );
  const roleRows = rolesApi.payload?.data ?? [];
  const policies = caApi.payload?.data ?? [];
  const signIns = signinsApi.payload?.data ?? [];
  const licenses = licensesApi.payload?.data ?? [];

  const licensedUsers = users.filter((user) => user.licensed).length;
  const unlicensedUsers = users.filter((user) => !user.licensed).length;
  const mfaEnabled = mfaRows.filter((row) => row.mfaStatus === "Enabled").length;
  const mfaMissing = mfaRows.filter((row) => row.mfaStatus === "Missing").length;
  const mfaUnknown = mfaRows.filter((row) => row.mfaStatus === "Unknown").length;
  const globalAdmins = roleRows.filter((row) => row.roleName === "Global Administrator").length;
  const adminsWithoutMfa = roleRows.filter((role) => {
    const mfa = mfaRows.find((row) => row.userPrincipalName === role.userPrincipalName);
    return mfa?.mfaStatus === "Missing";
  }).length;
  const assignedLicenseUnits = licenses.reduce((sum, license) => sum + license.assignedUnits, 0);
  const availableLicenseUnits = licenses.reduce(
    (sum, license) =>
      license.isUnlimitedOrNotCounted
        ? sum
        : sum + Number.parseInt(license.availableDisplay.replace(/,/g, ""), 10),
    0,
  );
  const roleMap = new Map(roleRows.map((row) => [row.userPrincipalName, row.roleName]));
  const mfaMap = new Map(mfaRows.map((row) => [row.userPrincipalName, row.mfaStatus]));

  const warnings = [
    usersApi.payload?.warning,
    licensesApi.payload?.warning,
    mfaApi.payload?.warnings?.join("; "),
    signinsApi.payload?.error,
    caApi.payload?.error,
    rolesApi.payload?.error,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-950">Microsoft 365</h1>
        <p className="mt-2 text-sm font-medium text-slate-600">
          Accurate user, MFA, admin role, sign-in failure, Conditional Access, and license reporting
          from Microsoft Graph. Security score and risk score are intentionally hidden.
        </p>
      </div>

      {warnings.length > 0 ? (
        <SectionCard title="Current Microsoft 365 warnings">
          <ul className="space-y-2 text-sm font-semibold text-amber-800">
            {warnings.map((warning) => (
              <li key={warning}>- {warning}</li>
            ))}
          </ul>
        </SectionCard>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-xl px-4 py-2 text-sm font-bold shadow-sm ${
              activeTab === tab
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Summary" ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Total Users" value={liveValue(users.length, usersApi.payload?.source)} state={usersApi.payload?.source} />
            <MetricCard label="Licensed Users" value={liveValue(licensedUsers, usersApi.payload?.source)} state={usersApi.payload?.source} />
            <MetricCard label="Unlicensed Users" value={liveValue(unlicensedUsers, usersApi.payload?.source)} state={usersApi.payload?.source} />
            <MetricCard label="MFA Enabled" value={liveValue(mfaEnabled, mfaApi.payload?.source)} state={mfaApi.payload?.source} />
            <MetricCard label="MFA Missing" value={liveValue(mfaMissing, mfaApi.payload?.source)} state={mfaApi.payload?.source} />
            <MetricCard label="MFA Unknown" value={liveValue(mfaUnknown, mfaApi.payload?.source)} state={mfaApi.payload?.source} />
            <MetricCard label="Conditional Access Policies" value={liveValue(policies.length, caApi.payload?.source)} state={caApi.payload?.source} />
            <MetricCard label="Sign-in Failures" value={liveValue(signIns.length, signinsApi.payload?.source)} state={signinsApi.payload?.source} />
            <MetricCard label="Global Administrators" value={liveValue(globalAdmins, rolesApi.payload?.source)} state={rolesApi.payload?.source} />
            <MetricCard label="Admins Without MFA" value={liveValue(adminsWithoutMfa, rolesApi.payload?.source)} state={rolesApi.payload?.source} />
            <MetricCard label="Assigned License Units" value={liveValue(assignedLicenseUnits, licensesApi.payload?.source)} state={licensesApi.payload?.source} />
            <MetricCard label="Available License Units" value={liveValue(availableLicenseUnits, licensesApi.payload?.source)} state={licensesApi.payload?.source} />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard title="MFA Enabled / Missing / Unknown">
              <BreakdownBar segments={[
                { label: "Enabled", value: liveValue(mfaEnabled, mfaApi.payload?.source) as number | null, className: "bg-emerald-500" },
                { label: "Missing", value: liveValue(mfaMissing, mfaApi.payload?.source) as number | null, className: "bg-rose-500" },
                { label: "Unknown", value: liveValue(mfaUnknown, mfaApi.payload?.source) as number | null, className: "bg-slate-400" },
              ]} />
            </SectionCard>
            <SectionCard title="Licensed / Unlicensed">
              <BreakdownBar segments={[
                { label: "Licensed", value: liveValue(licensedUsers, usersApi.payload?.source) as number | null, className: "bg-blue-600" },
                { label: "Unlicensed", value: liveValue(unlicensedUsers, usersApi.payload?.source) as number | null, className: "bg-slate-400" },
              ]} />
            </SectionCard>
            <SectionCard title="Conditional Access policy state">
              <BreakdownBar segments={[
                { label: "Enabled", value: liveValue(policies.filter((policy) => policy.state === "enabled").length, caApi.payload?.source) as number | null, className: "bg-emerald-500" },
                { label: "Report-only", value: liveValue(policies.filter((policy) => policy.state === "enabledForReportingButNotEnforced").length, caApi.payload?.source) as number | null, className: "bg-amber-500" },
                { label: "Disabled", value: liveValue(policies.filter((policy) => policy.state === "disabled").length, caApi.payload?.source) as number | null, className: "bg-slate-400" },
              ]} />
            </SectionCard>
            <SectionCard title="Sign-in failures">
              <BreakdownBar segments={[
                { label: "Failures", value: liveValue(signIns.length, signinsApi.payload?.source) as number | null, className: "bg-rose-500" },
              ]} />
            </SectionCard>
          </div>
        </div>
      ) : null}

      {activeTab === "Users" ? (
        <SectionCard title="Users">
          <DataTable
            rows={users}
            columns={[
              { header: "User Principal Name", cell: (row) => row.userPrincipalName },
              { header: "Display Name", cell: (row) => row.displayName },
              { header: "License Status", cell: (row) => <Badge label={row.licenseStatus} /> },
              { header: "MFA Status", cell: (row) => <Badge label={mfaMap.get(row.userPrincipalName) ?? "Unknown"} /> },
              { header: "Admin Role", cell: (row) => roleMap.get(row.userPrincipalName) ?? "None" },
              { header: "Last Sign-in", cell: () => "Not available" },
              { header: "Account Enabled", cell: (row) => (row.accountEnabled ? "Yes" : "No") },
              { header: "Assigned Licenses", cell: (row) => <LicenseBadges licenses={row.assignedLicenseNames} /> },
            ]}
          />
        </SectionCard>
      ) : null}

      {activeTab === "MFA" ? (
        <div className="grid gap-6 xl:grid-cols-3">
          <MetricCard label="MFA Enabled users" value={liveValue(mfaEnabled, mfaApi.payload?.source)} state={mfaApi.payload?.source} />
          <MetricCard label="MFA Missing users" value={liveValue(mfaMissing, mfaApi.payload?.source)} state={mfaApi.payload?.source} />
          <MetricCard label="MFA Unknown users" value={liveValue(mfaUnknown, mfaApi.payload?.source)} state={mfaApi.payload?.source} />
          <div className="xl:col-span-3">
            <SectionCard title="Missing / unknown MFA users">
              <DataTable
                rows={mfaRows.filter((row) => row.mfaStatus !== "Enabled")}
                columns={[
                  { header: "User", cell: (row) => row.userPrincipalName },
                  { header: "Display Name", cell: (row) => row.displayName },
                  { header: "MFA Status", cell: (row) => <Badge label={row.mfaStatus} /> },
                  { header: "Account Enabled", cell: (row) => (row.accountEnabled ? "Yes" : "No") },
                ]}
              />
            </SectionCard>
          </div>
        </div>
      ) : null}

      {activeTab === "Sign-in Failures" ? (
        <SectionCard title="Sign-in Failures">
          <DataTable
            rows={signIns}
            columns={[
              { header: "User", cell: (row) => row.userPrincipalName },
              { header: "App", cell: (row) => row.appDisplayName },
              { header: "IP Address", cell: (row) => row.ipAddress },
              { header: "Location", cell: (row) => row.location || "Not available" },
              { header: "Failure Reason", cell: (row) => row.failureReason },
              { header: "Conditional Access Result", cell: (row) => row.conditionalAccessStatus },
              { header: "Time", cell: (row) => dateTime(row.createdDateTime) },
            ]}
          />
        </SectionCard>
      ) : null}

      {activeTab === "Conditional Access" ? (
        <SectionCard title="Conditional Access">
          <DataTable
            rows={policies}
            columns={[
              { header: "Policy Name", cell: (row) => row.policyName },
              { header: "State", cell: (row) => row.state },
              { header: "Grant Controls", cell: (row) => row.grantControls },
              { header: "Session Controls", cell: (row) => row.sessionControls },
              { header: "Created", cell: (row) => dateTime(row.created) },
              { header: "Modified", cell: (row) => dateTime(row.modified) },
            ]}
          />
        </SectionCard>
      ) : null}

      {activeTab === "Admin Roles" ? (
        <SectionCard title="Admin Roles">
          <DataTable
            rows={roleRows}
            columns={[
              { header: "User", cell: (row) => row.userPrincipalName },
              { header: "Role", cell: (row) => row.roleName },
              { header: "MFA Status", cell: (row) => <Badge label={mfaMap.get(row.userPrincipalName) ?? "Unknown"} /> },
              { header: "Account Enabled", cell: (row) => (row.accountEnabled ? "Yes" : "No") },
            ]}
          />
        </SectionCard>
      ) : null}

      {activeTab === "Licenses" ? (
        <SectionCard title="Licenses">
          <DataTable
            rows={licenses}
            columns={[
              { header: "License Name", cell: (row) => row.friendlyName },
              { header: "SKU Part Number", cell: (row) => row.skuPartNumber },
              { header: "Enabled Units", cell: (row) => row.enabledUnits.toLocaleString() },
              { header: "Assigned Units", cell: (row) => row.assignedUnits.toLocaleString() },
              { header: "Available Units", cell: (row) => row.availableDisplay },
              { header: "Warning Units", cell: (row) => row.warningUnits.toLocaleString() },
              { header: "Suspended Units", cell: (row) => row.suspendedUnits.toLocaleString() },
              { header: "Usage %", cell: (row) => `${row.usagePercent}%` },
            ]}
          />
        </SectionCard>
      ) : null}

      {activeTab === "Sync Debug" ? (
        <SectionCard title="Sync Debug" description="Operational sync state without secrets.">
          <DataTable
            rows={[
              ["Last sync time", new Date().toISOString()],
              ["Token status", testApi.payload?.ok ? "Connected" : testApi.payload?.error ?? "Not available"],
              ["Users endpoint status", usersApi.payload?.source ?? "Not available"],
              ["Licenses endpoint status", licensesApi.payload?.source ?? "Not available"],
              ["MFA endpoint status", mfaApi.payload?.source ?? "Not available"],
              ["Sign-in logs endpoint status", signinsApi.payload?.source ?? "Not available"],
              ["Conditional Access endpoint status", caApi.payload?.source ?? "Not available"],
              ["Admin roles endpoint status", rolesApi.payload?.source ?? "Not available"],
              ["Total users pulled", String(users.length)],
              ["Subscribed SKUs pulled", String(licenses.length)],
              ["License map entries", String(licenses.length)],
              ["Unmapped SKU IDs", JSON.stringify(usersApi.payload?.meta?.unmappedSkuIds ?? [])],
              ["Unlimited/not-counted SKUs", JSON.stringify(licensesApi.payload?.meta?.unlimitedOrNotCountedSkus ?? [])],
              ["Licensed users", String(licensedUsers)],
              ["Unlicensed users", String(unlicensedUsers)],
              ["Assigned license units", String(assignedLicenseUnits)],
              ["Available license units", String(availableLicenseUnits)],
              ["Current warnings", warnings.join("; ") || "None"],
              ["Current errors", [usersApi.payload?.error, licensesApi.payload?.error, mfaApi.payload?.error].filter(Boolean).join("; ") || "None"],
            ]}
            columns={[
              { header: "Item", cell: (row) => <span className="font-bold">{row[0]}</span> },
              { header: "Value", cell: (row) => row[1] },
            ]}
          />
        </SectionCard>
      ) : null}
    </div>
  );
}
