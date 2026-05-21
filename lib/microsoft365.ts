import { readableSkuPartNumber } from "./format";

export const UNLIMITED_LICENSE_THRESHOLD = 100000;

export const FRIENDLY_LICENSE_NAMES: Record<string, string> = {
  SPB: "Microsoft 365 Business Premium",
  O365_BUSINESS_PREMIUM: "Microsoft 365 Business Standard",
  BUSINESS_BASIC: "Microsoft 365 Business Basic",
  ENTERPRISEPACK: "Office 365 E3",
  ENTERPRISEPREMIUM: "Office 365 E5",
  EXCHANGESTANDARD: "Exchange Online Plan 1",
  EXCHANGEENTERPRISE: "Exchange Online Plan 2",
  POWER_BI_STANDARD: "Power BI Free",
  DEFENDER_ENDPOINT_P1: "Microsoft Defender for Endpoint P1",
  DEFENDER_ENDPOINT_P2: "Microsoft Defender for Endpoint P2",
  AAD_PREMIUM: "Microsoft Entra ID P1",
  AAD_PREMIUM_P2: "Microsoft Entra ID P2",
  EMS: "Enterprise Mobility + Security",
  INTUNE_A: "Microsoft Intune",
  TEAMS_EXPLORATORY: "Microsoft Teams Exploratory",
  FLOW_FREE: "Power Automate Free",
};

export type GraphCredentials = {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  clientName: string;
  displayName: string;
};

export type GraphSubscribedSku = {
  skuId: string;
  skuPartNumber: string;
  consumedUnits: number;
  prepaidUnits?: {
    enabled?: number;
    warning?: number;
    suspended?: number;
  };
};

export type NormalizedLicense = {
  skuId: string;
  skuPartNumber: string;
  friendlyName: string;
  enabledUnits: number;
  assignedUnits: number;
  availableUnits: number;
  availableDisplay: string;
  warningUnits: number;
  suspendedUnits: number;
  usagePercent: number;
  isUnlimitedOrNotCounted: boolean;
};

export type GraphUser = {
  id: string;
  displayName?: string | null;
  userPrincipalName?: string | null;
  accountEnabled?: boolean | null;
  userType?: string | null;
  assignedLicenses?: { skuId: string }[];
};

export function getMicrosoft365Credentials(): GraphCredentials | null {
  const tenantId = process.env.MICROSOFT_TENANT_ID ?? process.env.MS_TENANT_ID;
  const clientId = process.env.MICROSOFT_CLIENT_ID ?? process.env.MS_CLIENT_ID;
  const clientSecret =
    process.env.MICROSOFT_CLIENT_SECRET ?? process.env.MS_CLIENT_SECRET;

  if (!tenantId || !clientId || !clientSecret) {
    return null;
  }

  return {
    tenantId,
    clientId,
    clientSecret,
    clientName: process.env.MICROSOFT_365_CLIENT_NAME ?? "MCA",
    displayName: process.env.MICROSOFT_365_DISPLAY_NAME ?? "Microsoft 365 Tenant",
  };
}

export async function getGraphToken(credentials: GraphCredentials) {
  const body = new URLSearchParams({
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
    grant_type: "client_credentials",
    scope: "https://graph.microsoft.com/.default",
  });

  const response = await fetch(
    `https://login.microsoftonline.com/${credentials.tenantId}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(await graphErrorMessage(response, "Unable to obtain Microsoft Graph token"));
  }

  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) {
    throw new Error("Microsoft Graph token response did not include an access token.");
  }

  return payload.access_token;
}

export async function graphGet<T>(token: string, pathOrUrl: string) {
  const url = pathOrUrl.startsWith("https://")
    ? pathOrUrl
    : `https://graph.microsoft.com${pathOrUrl}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await graphErrorMessage(response, `Graph request failed for ${pathOrUrl}`));
  }

  return (await response.json()) as T;
}

export async function graphGetCollection<T>(token: string, pathOrUrl: string) {
  const items: T[] = [];
  let nextUrl: string | undefined = pathOrUrl;

  while (nextUrl) {
    const currentUrl: string = nextUrl;
    const payload: { value?: T[]; "@odata.nextLink"?: string } = await graphGet<{
      value?: T[];
      "@odata.nextLink"?: string;
    }>(token, currentUrl);
    items.push(...(payload.value ?? []));
    nextUrl = payload["@odata.nextLink"];
  }

  return items;
}

export async function graphErrorMessage(response: Response, fallback: string) {
  let detail = "";
  try {
    const payload = (await response.json()) as {
      error?: { code?: string; message?: string };
      error_description?: string;
    };
    detail =
      payload.error?.message ??
      payload.error_description ??
      payload.error?.code ??
      "";
  } catch {
    detail = await response.text().catch(() => "");
  }

  return `${fallback}: HTTP ${response.status}${detail ? ` - ${detail}` : ""}`;
}

export function friendlyLicenseName(skuPartNumber: string) {
  return FRIENDLY_LICENSE_NAMES[skuPartNumber] ?? readableSkuPartNumber(skuPartNumber);
}

export function normalizeLicenses(skus: GraphSubscribedSku[]): NormalizedLicense[] {
  return skus.map((sku) => {
    const enabledUnits = sku.prepaidUnits?.enabled ?? 0;
    const assignedUnits = sku.consumedUnits ?? 0;
    const warningUnits = sku.prepaidUnits?.warning ?? 0;
    const suspendedUnits = sku.prepaidUnits?.suspended ?? 0;
    const isUnlimitedOrNotCounted = enabledUnits > UNLIMITED_LICENSE_THRESHOLD;
    const availableUnits =
      enabledUnits === 0 || isUnlimitedOrNotCounted ? 0 : Math.max(enabledUnits - assignedUnits, 0);
    const usagePercent =
      enabledUnits === 0 || isUnlimitedOrNotCounted
        ? 0
        : Math.round((assignedUnits / enabledUnits) * 100);

    return {
      skuId: sku.skuId,
      skuPartNumber: sku.skuPartNumber,
      friendlyName: friendlyLicenseName(sku.skuPartNumber),
      enabledUnits,
      assignedUnits,
      availableUnits,
      availableDisplay: isUnlimitedOrNotCounted
        ? "Unlimited / Not counted"
        : availableUnits.toLocaleString(),
      warningUnits,
      suspendedUnits,
      usagePercent,
      isUnlimitedOrNotCounted,
    };
  });
}

export function buildLicenseNameMap(licenses: NormalizedLicense[]) {
  return new Map(licenses.map((license) => [license.skuId.toLowerCase(), license.friendlyName]));
}

export function normalizeUser(user: GraphUser, licenseMap: Map<string, string>, clientName: string) {
  const assignedLicenseSkuIds = (user.assignedLicenses ?? []).map((license) => license.skuId);
  const assignedLicenseNames = assignedLicenseSkuIds.map(
    (skuId) => licenseMap.get(skuId.toLowerCase()) ?? "Unknown SKU",
  );
  const licensed = assignedLicenseSkuIds.length > 0;

  return {
    id: user.id,
    displayName: user.displayName ?? "Not available",
    userPrincipalName: user.userPrincipalName ?? "Not available",
    accountEnabled: Boolean(user.accountEnabled),
    userType: user.userType ?? "Unknown",
    licensed,
    licenseStatus: licensed ? "Licensed" : "Unlicensed",
    assignedLicenseSkuIds,
    assignedLicenseNames,
    assignedLicenseCount: assignedLicenseSkuIds.length,
    clientName,
  };
}

export function isStrongAuthenticationMethod(method: { "@odata.type"?: string }) {
  const type = method["@odata.type"] ?? "";
  return [
    "microsoft.graph.microsoftAuthenticatorAuthenticationMethod",
    "microsoft.graph.fido2AuthenticationMethod",
    "microsoft.graph.phoneAuthenticationMethod",
    "microsoft.graph.softwareOathAuthenticationMethod",
    "microsoft.graph.windowsHelloForBusinessAuthenticationMethod",
    "microsoft.graph.temporaryAccessPassAuthenticationMethod",
    "microsoft.graph.passwordlessMicrosoftAuthenticatorAuthenticationMethod",
  ].some((strongType) => type.includes(strongType));
}
