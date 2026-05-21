"use client";

import { useEffect, useState } from "react";
import type { ApiEnvelope } from "@/lib/types";

export function useApi<T>(url: string, refreshKey?: unknown) {
  const [payload, setPayload] = useState<ApiEnvelope<T> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(url, { cache: "no-store" })
      .then((response) => response.json())
      .then((data: ApiEnvelope<T>) => {
        if (!cancelled) {
          setPayload(data);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setPayload({
            ok: false,
            source: "error",
            clientName: "All Clients",
            data: [] as T,
            error: error instanceof Error ? error.message : "Request failed.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url, refreshKey]);

  return { payload, loading };
}
