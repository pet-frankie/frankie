import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Booking, Client, Platform, Unit } from "./seed";

let cached: SupabaseClient | null | undefined;

/** Server-side Supabase client with the secret key, or null when the keys aren't available (local dev, previews). */
export function db(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  // Vercel pulls sensitive values locally as "[SENSITIVE]" placeholders.
  const usable = (v?: string) => Boolean(v && !v.startsWith("["));
  cached = usable(url) && usable(key) ? createClient(url!, key!, { auth: { persistSession: false } }) : null;
  return cached;
}

type PlatformRow = { id: string; name: string; fee: number; sort: number };
type ServiceRow = { platform_id: string; slug: string; name: string; unit: string; price: number; sort: number };
type ClientRow = {
  id: string;
  name: string;
  platforms: string[];
  since: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  past_net: number;
  past_bookings: number;
  past_last: string | null;
  past_last_service: string | null;
};
type PetRow = { client_id: string; name: string; kind: string; meta: string | null; notes: string | null; sort: number };
export type BookingRow = {
  id: string;
  start_date: string;
  end_date: string | null;
  client: string;
  pet: string;
  platform: string;
  service: string;
  price: number;
  fee_pct: number;
  start_time: string | null;
  end_time: string | null;
};

const opt = <T,>(v: T | null) => v ?? undefined;

export function toPlatforms(platforms: PlatformRow[], services: ServiceRow[]): Platform[] {
  return [...platforms]
    .sort((a, b) => a.sort - b.sort)
    .map((p) => ({
      id: p.id,
      name: p.name,
      fee: Number(p.fee),
      services: services
        .filter((s) => s.platform_id === p.id)
        .sort((a, b) => a.sort - b.sort)
        .map((s) => ({ id: s.slug, name: s.name, unit: s.unit as Unit, price: Number(s.price) })),
    }));
}

export function toClients(clients: ClientRow[], pets: PetRow[]): Client[] {
  return clients.map((c) => ({
    id: c.id,
    name: c.name,
    platforms: c.platforms ?? [],
    since: opt(c.since),
    phone: opt(c.phone),
    email: opt(c.email),
    address: opt(c.address),
    pastNet: Number(c.past_net),
    pastBookings: c.past_bookings,
    pastLast: opt(c.past_last),
    pastLastService: opt(c.past_last_service),
    pets: pets
      .filter((p) => p.client_id === c.id)
      .sort((a, b) => a.sort - b.sort)
      .map((p) => ({ name: p.name, kind: p.kind, meta: opt(p.meta), notes: opt(p.notes) })),
  }));
}

export function toBooking(b: BookingRow): Booking {
  return {
    id: b.id,
    start: b.start_date,
    end: opt(b.end_date),
    client: b.client,
    pet: b.pet,
    platform: b.platform,
    service: b.service,
    price: Number(b.price),
    feePct: Number(b.fee_pct),
    startTime: opt(b.start_time),
    endTime: opt(b.end_time),
  };
}

export function fromBooking(b: Booking): BookingRow {
  return {
    id: b.id,
    start_date: b.start,
    end_date: b.end ?? null,
    client: b.client,
    pet: b.pet,
    platform: b.platform,
    service: b.service,
    price: b.price,
    fee_pct: b.feePct,
    start_time: b.startTime ?? null,
    end_time: b.endTime ?? null,
  };
}

const BOOKING_COLUMNS: Record<keyof Omit<Booking, "id">, keyof BookingRow> = {
  start: "start_date",
  end: "end_date",
  client: "client",
  pet: "pet",
  platform: "platform",
  service: "service",
  price: "price",
  feePct: "fee_pct",
  startTime: "start_time",
  endTime: "end_time",
};

/** Maps a partial booking to column updates. Keys present with `undefined` clear the column. */
export function bookingPatch(patch: Partial<Booking>) {
  const out: Record<string, unknown> = {};
  for (const [k, col] of Object.entries(BOOKING_COLUMNS)) if (k in patch) out[col] = patch[k as keyof Booking] ?? null;
  return out;
}
