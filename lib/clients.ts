import type { ClientName } from "./types";

export const CLIENTS: ClientName[] = [
  "All Clients",
  "MCA",
  "Granada",
  "Sequoia Networks",
  "Empowering Legal",
  "GIS",
];

export const CLIENT_OPTIONS = [...CLIENTS, "Add Client"] as const;

export const DEFAULT_CLIENT: ClientName = "All Clients";

export function isKnownClient(value: string | null | undefined): value is ClientName {
  return CLIENTS.includes(value as ClientName);
}

export function normalizeClient(value: string | null | undefined): ClientName {
  return isKnownClient(value) ? value : DEFAULT_CLIENT;
}

export function itemMatchesClient<T extends { clientName?: string; client?: string }>(
  item: T,
  selectedClient: ClientName,
) {
  if (selectedClient === "All Clients") {
    return true;
  }

  return item.clientName === selectedClient || item.client === selectedClient;
}
