export type ClientName =
  | "All Clients"
  | "MCA"
  | "Granada"
  | "Sequoia Networks"
  | "Empowering Legal"
  | "GIS";

export type ToolType =
  | "Microsoft 365"
  | "Google Workspace"
  | "Freshdesk"
  | "Datto RMM"
  | "Meraki";

export type DataState = "live" | "sample" | "not_configured" | "error" | "partial";

export type StatusLevel = "Healthy" | "Needs Review" | "Critical" | "Not available";

export type MetricValue = number | string | null;

export type MetricCard = {
  label: string;
  value: MetricValue;
  helper?: string;
  state?: DataState;
};

export type IntegrationStatus = {
  displayName: string;
  clientName: string;
  toolType: ToolType;
  status: "Connected" | "Partial Sync" | "Sample Data" | "Not Configured" | "Error";
  source: "Live API" | "Environment" | "Sample" | "Local";
  lastTested: string | null;
  lastSync: string | null;
  lastError: string | null;
};

export type ApiEnvelope<T> = {
  ok: boolean;
  source: DataState;
  clientName: string;
  data: T;
  warning?: string;
  error?: string;
  warnings?: string[];
  errors?: string[];
  meta?: Record<string, unknown>;
};
