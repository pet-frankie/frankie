import { NextResponse } from "next/server";
import { loadData } from "@/lib/data";
import { logToPostHog } from "@/lib/posthog-logs";

/** Downloads everything the signed-in sitter has stored in Frankie, as JSON. */
export async function GET() {
  const { platforms, clients, bookings, user } = await loadData();
  const body = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      account: user ? { name: user.name, email: user.email } : user,
      platforms,
      clients,
      bookings: bookings.map((b) => ({ ...b, client: clients.find((c) => c.id === b.clientId)?.name ?? null })),
    },
    null,
    2,
  );
  logToPostHog("Data export generated", {
    route: "/api/export",
    booking_count: bookings.length,
    client_count: clients.length,
  });
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="frankie-export-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
