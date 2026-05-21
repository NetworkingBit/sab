import { NextResponse } from "next/server";
import { sampleTickets } from "@/lib/sample-data";

const statusMap: Record<number, string> = {
  2: "Open",
  3: "Pending",
  4: "Resolved",
  5: "Closed",
  6: "Waiting For Customer Response",
  7: "Waiting For 3rd Party",
  8: "Waiting On Agent",
};

const priorityMap: Record<number, string> = {
  1: "Low",
  2: "Medium",
  3: "High",
  4: "Urgent",
};

function age(createdAt: string) {
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) {
    return "Not available";
  }
  const days = Math.max(Math.floor((Date.now() - created) / 86_400_000), 0);
  return days === 0 ? "Today" : `${days} day${days === 1 ? "" : "s"}`;
}

export async function GET() {
  const domain = process.env.FRESHDESK_DOMAIN;
  const apiKey = process.env.FRESHDESK_API_KEY;
  const clientName = process.env.FRESHDESK_CLIENT_NAME ?? "All Clients";

  if (!domain || !apiKey) {
    return NextResponse.json({
      ok: false,
      source: "sample",
      clientName,
      data: sampleTickets,
      warning:
        "Freshdesk API is not configured. Showing clearly labelled sample tickets only on this page.",
    });
  }

  try {
    const response = await fetch(`https://${domain}/api/v2/tickets?per_page=100`, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${apiKey}:X`).toString("base64")}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Freshdesk request failed: HTTP ${response.status}`);
    }

    const tickets = (await response.json()) as Record<string, unknown>[];
    return NextResponse.json({
      ok: true,
      source: "live",
      clientName,
      data: tickets.map((ticket) => ({
        id: ticket.id,
        client: String(ticket.company_id ?? clientName),
        subject: String(ticket.subject ?? "Not available"),
        status: statusMap[Number(ticket.status)] ?? String(ticket.status ?? "Not available"),
        priority:
          priorityMap[Number(ticket.priority)] ?? String(ticket.priority ?? "Not available"),
        requester: String(ticket.requester_id ?? "Not available"),
        assignedAgent: String(ticket.responder_id ?? "Unassigned"),
        createdAt: String(ticket.created_at ?? ""),
        updatedAt: String(ticket.updated_at ?? ""),
        dueBy: String(ticket.due_by ?? ""),
        age: age(String(ticket.created_at ?? "")),
        source: String(ticket.source ?? "Freshdesk"),
      })),
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      ok: false,
      source: "sample",
      clientName,
      data: sampleTickets,
      warning:
        error instanceof Error
          ? `${error.message}. Showing clearly labelled sample tickets.`
          : "Freshdesk API failed. Showing clearly labelled sample tickets.",
    });
  }
}
