"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CLIENTS, DEFAULT_CLIENT, normalizeClient } from "@/lib/clients";
import type { ClientName } from "@/lib/types";

type ClientContextValue = {
  selectedClient: ClientName;
  setSelectedClient: (client: ClientName) => void;
  clients: ClientName[];
  lastRefreshed: Date;
  refreshAnalytics: () => void;
};

const ClientContext = createContext<ClientContextValue | null>(null);

export function ClientProvider({ children }: { children: React.ReactNode }) {
  const [selectedClient, setSelectedClientState] = useState<ClientName>(DEFAULT_CLIENT);
  const [lastRefreshed, setLastRefreshed] = useState(() => new Date());

  useEffect(() => {
    setSelectedClientState(normalizeClient(window.localStorage.getItem("selectedClient")));
  }, []);

  const setSelectedClient = (client: ClientName) => {
    setSelectedClientState(client);
    window.localStorage.setItem("selectedClient", client);
  };

  const value = useMemo(
    () => ({
      selectedClient,
      setSelectedClient,
      clients: CLIENTS,
      lastRefreshed,
      refreshAnalytics: () => setLastRefreshed(new Date()),
    }),
    [selectedClient, lastRefreshed],
  );

  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
}

export function useClient() {
  const value = useContext(ClientContext);
  if (!value) {
    throw new Error("useClient must be used inside ClientProvider.");
  }

  return value;
}
