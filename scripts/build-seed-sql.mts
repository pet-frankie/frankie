// Writes supabase/seed.sql from the sample data in src/lib/seed.ts.
// Run with: node scripts/build-seed-sql.mts
import { writeFileSync } from "node:fs";
import { SEED_BOOKINGS, SEED_CLIENTS, SEED_PLATFORMS } from "../src/lib/seed.ts";

const q = (v: unknown): string =>
  v === undefined || v === null ? "null" : typeof v === "number" ? String(v) : Array.isArray(v) ? `array[${v.map(q).join(", ")}]::text[]` : sqlText(String(v));
// Non-ASCII characters are written as chr(n) so the SQL survives copy/paste in any encoding.
const sqlText = (str: string) =>
  str
    .split(/([^\x20-\x7e]+)/)
    .filter((part) => part !== "")
    .map((part) => (/^[\x20-\x7e]+$/.test(part) ? `'${part.replace(/'/g, "''")}'` : [...part].map((ch) => `chr(${ch.codePointAt(0)})`).join(" || ")))
    .join(" || ") || "''";
const row = (...vals: unknown[]) => `(${vals.map(q).join(", ")})`;

const lines = ["-- Sample data. Only loads into empty tables.", "begin;"];
const guard = (table: string, sql: string) => lines.push(`do $$ begin if not exists (select 1 from ${table}) then\n${sql};\nend if; end $$;`);

guard("platforms", `insert into platforms (id, name, fee, sort) values\n  ${SEED_PLATFORMS.map((p, i) => row(p.id, p.name, p.fee, i)).join(",\n  ")}`);
guard("services", `insert into services (platform_id, slug, name, unit, price, sort) values\n  ${SEED_PLATFORMS.flatMap((p) => p.services.map((s, j) => row(p.id, s.id, s.name, s.unit, s.price, j))).join(",\n  ")}`);
guard(
  "clients",
  `insert into clients (id, name, platforms, since, phone, email, address, past_net, past_bookings, past_last, past_last_service) values\n  ${SEED_CLIENTS.map((c) =>
    row(c.id, c.name, c.platforms, c.since, c.phone, c.email, c.address, c.pastNet, c.pastBookings, c.pastLast, c.pastLastService),
  ).join(",\n  ")}`,
);
guard("pets", `insert into pets (client_id, name, kind, meta, notes, sort) values\n  ${SEED_CLIENTS.flatMap((c) => c.pets.map((p, j) => row(c.id, p.name, p.kind, p.meta, p.notes, j))).join(",\n  ")}`);
guard(
  "bookings",
  `insert into bookings (id, start_date, end_date, client_id, client, pet, platform, service, price, fee_pct, start_time, end_time) values\n  ${SEED_BOOKINGS.map((b) =>
    row(b.id, b.start, b.end, b.clientId, b.client, b.pet, b.platform, b.service, b.price, b.feePct, b.startTime, b.endTime),
  ).join(",\n  ")}`,
);
lines.push("commit;", "");
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), lines.join("\n"));
console.log("wrote supabase/seed.sql");
