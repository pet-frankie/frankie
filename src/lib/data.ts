import "server-only";
import { redirect } from "next/navigation";
import { toBooking, toClients, toPlatforms } from "./db";
import { SEED_BOOKINGS, SEED_CLIENTS, SEED_PLATFORMS, type Booking, type Client, type Platform } from "./seed";
import { supabaseConfigured } from "./supabase/config";
import { supabaseServer } from "./supabase/server";

export type AppUser = { id: string; name: string; email: string };
export type AppData = { platforms: Platform[]; clients: Client[]; bookings: Booking[]; persisted: boolean; user: AppUser | null };

/** The signed-in sitter's data from Supabase, or the sample data when Supabase isn't configured. */
export async function loadData(): Promise<AppData> {
  if (!supabaseConfigured)
    return { platforms: SEED_PLATFORMS, clients: SEED_CLIENTS, bookings: SEED_BOOKINGS, persisted: false, user: null };

  const s = await supabaseServer();
  const {
    data: { user },
  } = await s.auth.getUser();
  if (!user) redirect("/login");

  // Row-level security limits each query to this user's rows.
  const [platforms, services, clients, pets, bookings] = await Promise.all([
    s.from("platforms").select("id, name, fee, sort"),
    s.from("services").select("platform_id, slug, name, unit, price, sort"),
    s.from("clients").select("id, name, platforms, since, phone, email, address, past_net, past_bookings, past_last, past_last_service").order("created_at"),
    s.from("pets").select("client_id, name, kind, meta, notes, sort"),
    s.from("bookings").select("*").order("start_date", { ascending: false }),
  ]);
  const error = platforms.error ?? services.error ?? clients.error ?? pets.error ?? bookings.error;
  if (error) throw new Error(`Couldn't load data from Supabase: ${error.message}`);

  const meta = user.user_metadata ?? {};
  return {
    platforms: toPlatforms(platforms.data ?? [], services.data ?? []),
    clients: toClients(clients.data ?? [], pets.data ?? []),
    bookings: (bookings.data ?? []).map(toBooking),
    persisted: true,
    user: { id: user.id, name: meta.full_name ?? meta.name ?? user.email ?? "You", email: user.email ?? "" },
  };
}
