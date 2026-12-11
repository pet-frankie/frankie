"use server";

import { redirect } from "next/navigation";
import { bookingPatch, fromBooking } from "@/lib/db";
import { supabaseConfigured } from "@/lib/supabase/config";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";
import { logToPostHog } from "@/lib/posthog-logs";
import { UNITS, type Booking, type Client, type Platform } from "@/lib/seed";

// Server functions are reachable by direct POST, so each one checks the session and its inputs.
// Queries run as the signed-in user, and row-level security keeps them to that user's rows.

/** The signed-in user's Supabase client, or null when Supabase isn't configured (sample-data mode). */
async function session() {
  if (!supabaseConfigured) return null;
  const s = await supabaseServer();
  const {
    data: { user },
  } = await s.auth.getUser();
  if (!user) throw new Error("Not signed in");
  return { s, userId: user.id };
}

/** Permanently deletes the signed-in account and everything it owns. */
export async function deleteAccount(confirmation: string) {
  if (confirmation !== "DELETE") fail("delete account", "type DELETE to confirm");
  const auth = await session();
  if (!auth) return;
  const { s, userId } = auth;
  // Remove the data first (as the user, so RLS applies), then the login itself.
  for (const table of ["bookings", "pets", "services", "clients", "platforms"]) {
    const { error } = await s.from(table).delete().eq("user_id", userId);
    if (error) fail("delete account", error.message);
  }
  const { error } = await supabaseAdmin().auth.admin.deleteUser(userId);
  if (error) fail("delete account", error.message);
  logToPostHog("Account deleted", { action: "deleteAccount" });
  await s.auth.signOut();
  redirect("/login?deleted=1");
}

export async function signOut() {
  if (supabaseConfigured) await (await supabaseServer()).auth.signOut();
  redirect("/login");
}

const isStr = (v: unknown, max = 500): v is string => typeof v === "string" && v.length <= max;
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isDate = (v: unknown): v is string => isStr(v, 10) && /^\d{4}-\d{2}-\d{2}$/.test(v);
const optional = (v: unknown, check: (x: unknown) => boolean) => v === undefined || v === null || check(v);

function validBooking(b: Partial<Booking>, partial = false) {
  const need = (k: keyof Booking, check: (x: unknown) => boolean) => (partial && !(k in b) ? true : check(b[k]));
  return (
    need("start", isDate) &&
    (!("end" in b) || optional(b.end, isDate)) &&
    need("clientId", (v) => isStr(v, 100) && (v as string) !== "") &&
    need("pet", (v) => isStr(v, 200)) &&
    need("platform", (v) => isStr(v, 100)) &&
    need("service", (v) => isStr(v, 200)) &&
    need("price", (v) => isNum(v) && (v as number) >= 0) &&
    need("feePct", (v) => isNum(v) && (v as number) >= 0 && (v as number) <= 100) &&
    (!("startTime" in b) || optional(b.startTime, (v) => isStr(v, 20))) &&
    (!("endTime" in b) || optional(b.endTime, (v) => isStr(v, 20)))
  );
}

function fail(what: string, message: string): never {
  throw new Error(`Couldn't ${what}: ${message}`);
}

export async function saveBookings(bookings: Booking[]) {
  const auth = await session();
  if (!auth) return;
  const { s, userId } = auth;
  if (!Array.isArray(bookings) || bookings.length > 5000 || !bookings.every((b) => isStr(b.id, 100) && validBooking(b)))
    fail("save bookings", "invalid booking");
  const { error } = await s.from("bookings").insert(bookings.map((b) => ({ ...fromBooking(b), user_id: userId })));
  if (error) {
    logToPostHog("Saving bookings failed", { action: "saveBookings", booking_count: bookings.length }, "error");
    fail("save bookings", error.message);
  }
  logToPostHog("Bookings saved", { action: "saveBookings", booking_count: bookings.length });
}

export async function updateBooking(id: string, patch: Partial<Booking>) {
  const auth = await session();
  if (!auth) return;
  const { s, userId } = auth;
  if (!isStr(id, 100) || !validBooking(patch, true)) fail("update booking", "invalid change");
  const { error } = await s.from("bookings").update(bookingPatch(patch)).eq("id", id).eq("user_id", userId);
  if (error) fail("update booking", error.message);
}

export async function deleteBookings(ids: string[]) {
  const auth = await session();
  if (!auth) return;
  const { s, userId } = auth;
  if (!Array.isArray(ids) || !ids.every((id) => isStr(id, 100))) fail("delete bookings", "invalid id");
  const { error } = await s.from("bookings").delete().in("id", ids).eq("user_id", userId);
  if (error) fail("delete bookings", error.message);
}

function validClient(c: Client) {
  return (
    isStr(c.id, 100) &&
    isStr(c.name, 200) &&
    c.name.trim() !== "" &&
    Array.isArray(c.platforms) &&
    c.platforms.every((p) => isStr(p, 100)) &&
    [c.since, c.phone, c.email, c.address].every((v) => optional(v, (x) => isStr(x))) &&
    Array.isArray(c.pets) &&
    c.pets.length <= 50 &&
    c.pets.every((p) => isStr(p.name, 200) && isStr(p.kind, 50) && optional(p.meta, (x) => isStr(x)) && optional(p.notes, (x) => isStr(x, 2000)))
  );
}

async function replacePets(s: NonNullable<Awaited<ReturnType<typeof session>>>["s"], userId: string, c: Client) {
  const { error: clearError } = await s.from("pets").delete().eq("client_id", c.id).eq("user_id", userId);
  if (clearError) fail("save pets", clearError.message);
  if (!c.pets.length) return;
  const pets = c.pets.map((p, sort) => ({ user_id: userId, client_id: c.id, name: p.name, kind: p.kind, meta: p.meta ?? null, notes: p.notes ?? null, sort }));
  const { error } = await s.from("pets").insert(pets);
  if (error) fail("save pets", error.message);
}

export async function createClient(c: Client) {
  const auth = await session();
  if (!auth) return;
  const { s, userId } = auth;
  if (!validClient(c)) fail("add client", "invalid client");

  const { error } = await s.from("clients").insert({
    user_id: userId,
    id: c.id,
    name: c.name,
    platforms: c.platforms,
    since: c.since ?? null,
    phone: c.phone ?? null,
    email: c.email ?? null,
    address: c.address ?? null,
  });
  if (error) fail("add client", error.message);
  await replacePets(s, userId, c);
}

export async function updateClient(c: Client) {
  const auth = await session();
  if (!auth) return;
  const { s, userId } = auth;
  if (!validClient(c)) fail("update client", "invalid client");
  const { error } = await s
    .from("clients")
    .update({ name: c.name, platforms: c.platforms, phone: c.phone ?? null, email: c.email ?? null, address: c.address ?? null })
    .eq("id", c.id)
    .eq("user_id", userId);
  if (error) fail("update client", error.message);
  await replacePets(s, userId, c);
}

export async function savePlatforms(platforms: Platform[]) {
  const auth = await session();
  if (!auth) return;
  const { s, userId } = auth;
  const ok =
    Array.isArray(platforms) &&
    platforms.length <= 50 &&
    platforms.every(
      (p) =>
        isStr(p.id, 100) &&
        isStr(p.name, 100) &&
        isNum(p.fee) &&
        p.fee >= 0 &&
        p.fee <= 100 &&
        Array.isArray(p.services) &&
        p.services.every((sv) => isStr(sv.id, 100) && isStr(sv.name, 200) && UNITS.includes(sv.unit) && isNum(sv.price) && sv.price >= 0),
    );
  if (!ok) fail("save rates", "invalid rates");

  const ids = platforms.map((p) => p.id);
  const { error: upsertError } = await s
    .from("platforms")
    .upsert(platforms.map((p, sort) => ({ user_id: userId, id: p.id, name: p.name, fee: p.fee, sort })), { onConflict: "user_id,id" });
  if (upsertError) fail("save rates", upsertError.message);

  if (ids.length) {
    const { error: removeError } = await s.from("platforms").delete().eq("user_id", userId).not("id", "in", `(${ids.map((id) => `"${id}"`).join(",")})`);
    if (removeError) fail("save rates", removeError.message);
  }

  const { error: clearError } = await s.from("services").delete().eq("user_id", userId).in("platform_id", ids);
  if (clearError) fail("save rates", clearError.message);

  const services = platforms.flatMap((p) => p.services.map((sv, sort) => ({ user_id: userId, platform_id: p.id, slug: sv.id, name: sv.name, unit: sv.unit, price: sv.price, sort })));
  if (services.length) {
    const { error } = await s.from("services").insert(services);
    if (error) fail("save rates", error.message);
  }
}
