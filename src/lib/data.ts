import "server-only";
import { db, toBooking, toClients, toPlatforms } from "./db";
import { SEED_BOOKINGS, SEED_CLIENTS, SEED_PLATFORMS, type Booking, type Client, type Platform } from "./seed";

export type AppData = { platforms: Platform[]; clients: Client[]; bookings: Booking[]; persisted: boolean };

/** Everything the app needs, from Supabase when it's configured, otherwise the sample data. */
export async function loadData(): Promise<AppData> {
  const s = db();
  if (!s) return { platforms: SEED_PLATFORMS, clients: SEED_CLIENTS, bookings: SEED_BOOKINGS, persisted: false };

  const [platforms, services, clients, pets, bookings] = await Promise.all([
    s.from("platforms").select("id, name, fee, sort"),
    s.from("services").select("platform_id, slug, name, unit, price, sort"),
    s.from("clients").select("id, name, platforms, since, phone, email, address, past_net, past_bookings, past_last, past_last_service").order("created_at"),
    s.from("pets").select("client_id, name, kind, meta, notes, sort"),
    s.from("bookings").select("*").order("start_date", { ascending: false }),
  ]);
  const error = platforms.error ?? services.error ?? clients.error ?? pets.error ?? bookings.error;
  if (error) throw new Error(`Couldn't load data from Supabase: ${error.message}`);

  return {
    platforms: toPlatforms(platforms.data ?? [], services.data ?? []),
    clients: toClients(clients.data ?? [], pets.data ?? []),
    bookings: (bookings.data ?? []).map(toBooking),
    persisted: true,
  };
}
