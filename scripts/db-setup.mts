// Creates the tables and loads the sample data if the database is empty.
// Run with: node --env-file=.env.local scripts/db-setup.mts
import { readFileSync, readdirSync } from "node:fs";
import pg from "pg";
import { SEED_BOOKINGS, SEED_CLIENTS, SEED_PLATFORMS } from "../src/lib/seed.ts";

const url = process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL;
if (!url) throw new Error("POSTGRES_URL_NON_POOLING is not set. Pull env vars first: vercel env pull .env.local --environment=production");

const client = new pg.Client({ connectionString: url.replace(/[?&]sslmode=[^&]*/, ""), ssl: { rejectUnauthorized: false } });
await client.connect();

const dir = new URL("../supabase/migrations/", import.meta.url);
for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  await client.query(readFileSync(new URL(file, dir), "utf8"));
  console.log("applied", file);
}

const { rows } = await client.query("select (select count(*) from platforms) + (select count(*) from bookings) as n");
if (Number(rows[0].n) > 0) {
  console.log("database already has data, skipping seed");
} else {
  await client.query("begin");
  for (const [i, p] of SEED_PLATFORMS.entries()) {
    await client.query("insert into platforms (id, name, fee, sort) values ($1, $2, $3, $4)", [p.id, p.name, p.fee, i]);
    for (const [j, s] of p.services.entries())
      await client.query("insert into services (platform_id, slug, name, unit, price, sort) values ($1, $2, $3, $4, $5, $6)", [p.id, s.id, s.name, s.unit, s.price, j]);
  }
  for (const c of SEED_CLIENTS) {
    await client.query(
      `insert into clients (id, name, platforms, since, phone, email, address, past_net, past_bookings, past_last, past_last_service)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [c.id, c.name, c.platforms, c.since ?? null, c.phone ?? null, c.email ?? null, c.address ?? null, c.pastNet, c.pastBookings, c.pastLast ?? null, c.pastLastService ?? null],
    );
    for (const [j, p] of c.pets.entries())
      await client.query("insert into pets (client_id, name, kind, meta, notes, sort) values ($1, $2, $3, $4, $5, $6)", [c.id, p.name, p.kind, p.meta ?? null, p.notes ?? null, j]);
  }
  for (const b of SEED_BOOKINGS)
    await client.query(
      `insert into bookings (id, start_date, end_date, client_id, client, pet, platform, service, price, fee_pct, start_time, end_time)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [b.id, b.start, b.end ?? null, b.clientId, b.client, b.pet, b.platform, b.service, b.price, b.feePct, b.startTime ?? null, b.endTime ?? null],
    );
  await client.query("commit");
  console.log(`seeded ${SEED_PLATFORMS.length} platforms, ${SEED_CLIENTS.length} clients, ${SEED_BOOKINGS.length} bookings`);
}
await client.end();
