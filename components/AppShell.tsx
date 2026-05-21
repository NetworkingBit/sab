"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClientProvider, useClient } from "./ClientContext";
import { CLIENTS } from "@/lib/clients";

const navItems = [
  { label: "Overview", href: "/" },
  { label: "Client Dashboard", href: "/client-dashboard" },
  { label: "Microsoft 365", href: "/microsoft365" },
  { label: "Google Workspace", href: "/google-workspace" },
  { label: "Freshdesk", href: "/freshdesk" },
  { label: "Datto RMM", href: "/datto-rmm" },
  { label: "Meraki", href: "/meraki" },
  { label: "API Settings", href: "/api-settings" },
];

function ShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { selectedClient, setSelectedClient, lastRefreshed, refreshAnalytics } = useClient();

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-800 bg-slate-950 px-5 py-6 text-white lg:block">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">MSP</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">Analytics Portal</h1>
        </div>
        <nav className="mt-10 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-200 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-4 shadow-sm backdrop-blur lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-700">
                MSP Analytics Portal
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                {selectedClient === "All Clients"
                  ? "All client analytics"
                  : `${selectedClient} dashboard`}
              </h2>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <select
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm"
                value={selectedClient}
                onChange={(event) => setSelectedClient(event.target.value as typeof selectedClient)}
                aria-label="Client selector"
              >
                {CLIENTS.map((client) => (
                  <option key={client}>{client}</option>
                ))}
              </select>
              <button className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 shadow-sm">
                Add Client
              </button>
              <button
                onClick={refreshAnalytics}
                className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
              >
                Refresh Analytics
              </button>
              <select className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm">
                <option>Auto-refresh Off</option>
                <option>Every 5 min</option>
                <option>Every 15 min</option>
                <option>Every 60 min</option>
              </select>
              <div className="text-right text-xs font-semibold text-slate-600">
                <div>Last refreshed</div>
                <div className="text-slate-900">{lastRefreshed.toLocaleString()}</div>
              </div>
              <div className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-800">
                Logged in as admin
              </div>
              <button className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 shadow-sm">
                Logout
              </button>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ClientProvider>
      <ShellContent>{children}</ShellContent>
    </ClientProvider>
  );
}
