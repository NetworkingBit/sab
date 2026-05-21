"use client";

import { Badge } from "@/components/Badge";
import { MetricCard, SectionCard } from "@/components/Card";
import { DataTable } from "@/components/Table";
import { useClient } from "@/components/ClientContext";
import { useApi } from "@/components/useApi";
import { itemMatchesClient } from "@/lib/clients";
import { dateTime } from "@/lib/format";

type Ticket = {
  id: number;
  client: string;
  subject: string;
  status: string;
  priority: string;
  requester: string;
  assignedAgent: string;
  createdAt: string;
  updatedAt: string;
  dueBy: string;
  age: string;
  source: string;
};

export default function FreshdeskPage() {
  const { selectedClient, lastRefreshed } = useClient();
  const ticketsApi = useApi<Ticket[]>("/api/freshdesk/tickets", lastRefreshed);
  const tickets = (ticketsApi.payload?.data ?? []).filter((ticket) =>
    itemMatchesClient(ticket, selectedClient),
  );
  const count = (status: string) => tickets.filter((ticket) => ticket.status === status).length;
  const unresolvedStatuses = [
    "Open",
    "Pending",
    "Waiting For Customer Response",
    "Waiting For 3rd Party",
    "Waiting On Agent",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">Freshdesk</h1>
          <p className="mt-2 text-sm font-medium text-slate-600">
            Live ticket data when the Freshdesk API succeeds. Sample data is clearly labelled when
            the API is unavailable.
          </p>
        </div>
        {ticketsApi.payload?.source ? <Badge label={ticketsApi.payload.source} /> : null}
      </div>

      {ticketsApi.payload?.warning ? (
        <SectionCard title="Freshdesk data warning">
          <p className="font-semibold text-amber-800">{ticketsApi.payload.warning}</p>
        </SectionCard>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="All Unresolved" value={tickets.filter((ticket) => unresolvedStatuses.includes(ticket.status)).length} state={ticketsApi.payload?.source} />
        <MetricCard label="Open" value={count("Open")} state={ticketsApi.payload?.source} />
        <MetricCard label="Waiting For Customer Response" value={count("Waiting For Customer Response")} state={ticketsApi.payload?.source} />
        <MetricCard label="Waiting For 3rd Party" value={count("Waiting For 3rd Party")} state={ticketsApi.payload?.source} />
        <MetricCard label="Waiting On Agent" value={count("Waiting On Agent")} state={ticketsApi.payload?.source} />
        <MetricCard label="Pending" value={count("Pending")} state={ticketsApi.payload?.source} />
        <MetricCard label="Resolved" value={count("Resolved")} state={ticketsApi.payload?.source} />
        <MetricCard label="Closed" value={count("Closed")} state={ticketsApi.payload?.source} />
        <MetricCard label="Average Resolution Time" value={null} helper="Freshdesk resolution stats endpoint is not configured." />
      </div>

      <SectionCard title="Tickets">
        <DataTable
          rows={tickets}
          columns={[
            { header: "Ticket ID", cell: (row) => row.id },
            { header: "Client", cell: (row) => row.client },
            { header: "Subject", cell: (row) => row.subject },
            { header: "Status", cell: (row) => row.status },
            { header: "Priority", cell: (row) => row.priority },
            { header: "Requester", cell: (row) => row.requester },
            { header: "Assigned Agent", cell: (row) => row.assignedAgent },
            { header: "Created At", cell: (row) => dateTime(row.createdAt) },
            { header: "Updated At", cell: (row) => dateTime(row.updatedAt) },
            { header: "Due By", cell: (row) => dateTime(row.dueBy) },
            { header: "Age", cell: (row) => row.age },
            { header: "Source", cell: (row) => row.source },
          ]}
        />
      </SectionCard>
    </div>
  );
}
