import type { DataState, MetricValue } from "./types";

export function formatMetric(value: MetricValue) {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value.toLocaleString() : "Not available";
  }

  return value;
}

export function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Not available";
  }

  return `${Math.round(value)}%`;
}

export function stateLabel(state?: DataState) {
  switch (state) {
    case "live":
      return "Live";
    case "sample":
      return "Sample Data";
    case "partial":
      return "Partial Sync";
    case "not_configured":
      return "Not Configured";
    case "error":
      return "Error";
    default:
      return undefined;
  }
}

export function readableSkuPartNumber(skuPartNumber: string) {
  return skuPartNumber
    .toLowerCase()
    .split(/[_\-\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function dateTime(value: string | null | undefined) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString();
}
