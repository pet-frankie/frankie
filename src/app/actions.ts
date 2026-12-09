"use server";

import { bookingPatch, db, fromBooking } from "@/lib/db";
import { UNITS, type Booking, type Client, type Platform } from "@/lib/seed";

// These run on the server with the secret key. They're reachable by anyone who can load the app,
// so inputs are checked here. Add an auth check to each once sign-in exists.

const isStr = (v: unknown, max = 500): v is string => typeof v === "string" && v.length <= max;
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isDate = (v: unknown): v is string => isStr(v, 10) && /^\d{4}-\d{2}-\d{2}$/.test(v);
const optional = (v: unknown, check: (x: unknown) => boolean) => v === undefined || v === null || check(v);

function validBooking(b: Partial<Booking>, partial = false) {
  const need = (k: keyof Booking, check: (x: unknown) => boolean) => (partial && !(k in b) ? true : check(b[k]));
  return (
    need("start", isDate) &&
    (!("end" in b) || optional(b.end, isDate)) &&
    need("client", (v) => isStr(v, 200) && (v as string).trim() !== "") &&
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
  const s = db();
  if (!s) return;
  if (!Array.isArray(bookings) || bookings.length > 5000 || !bookings.every((b) => isStr(b.id, 100) && validBooking(b)))
    fail("save bookings", "invalid booking");
  const { error } = await s.from("bookings").insert(bookings.map(fromBooking));
  if (error) fail("save bookings", error.message);
}

export async function updateBooking(id: string, patch: Partial<Booking>) {
  const s = db();
  if (!s) return;
  if (!isStr(id, 100) || !validBooking(patch, true)) fail("update booking", "invalid change");
  const { error } = await s.from("bookings").update(bookingPatch(patch)).eq("id", id);
  if (error) fail("update booking", error.message);
}

export async function deleteBookings(ids: string[]) {
  const s = db();
  if (!s) return;
  if (!Array.isArray(ids) || !ids.every((id) => isStr(id, 100))) fail("delete bookings", "invalid id");
  const { error } = await s.from("bookings").delete().in("id", ids);
  if (error) fail("delete bookings", error.message);
}

export async function createClient(c: Client) {
  const s = db();
  if (!s) return;
  const ok =
    isStr(c.id, 100) &&
    isStr(c.name, 200) &&
    c.name.trim() !== "" &&
    Array.isArray(c.platforms) &&
    c.platforms.every((p) => isStr(p, 100)) &&
    [c.since, c.phone, c.email, c.address].every((v) => optional(v, (x) => isStr(x))) &&
    Array.isArray(c.pets) &&
    c.pets.length <= 50 &&
    c.pets.every((p) => isStr(p.name, 200) && isStr(p.kind, 50) && optional(p.meta, (x) => isStr(x)) && optional(p.notes, (x) => isStr(x, 2000)));
  if (!ok) fail("add client", "invalid client");

  const { error } = await s.from("clients").insert({
    id: c.id,
    name: c.name,
    platforms: c.platforms,
    since: c.since ?? null,
    phone: c.phone ?? null,
    email: c.email ?? null,
    address: c.address ?? null,
  });
  if (error) fail("add client", error.message);
  if (c.pets.length) {
    const pets = c.pets.map((p, sort) => ({ client_id: c.id, name: p.name, kind: p.kind, meta: p.meta ?? null, notes: p.notes ?? null, sort }));
    const { error: petError } = await s.from("pets").insert(pets);
    if (petError) fail("add pets", petError.message);
  }
}

export async function savePlatforms(platforms: Platform[]) {
  const s = db();
  if (!s) return;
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
  const { error: upsertError } = await s.from("platforms").upsert(platforms.map((p, sort) => ({ id: p.id, name: p.name, fee: p.fee, sort })));
  if (upsertError) fail("save rates", upsertError.message);

  if (ids.length) {
    const { error: removeError } = await s.from("platforms").delete().not("id", "in", `(${ids.map((id) => `"${id}"`).join(",")})`);
    if (removeError) fail("save rates", removeError.message);
  }

  const { error: clearError } = await s.from("services").delete().in("platform_id", ids);
  if (clearError) fail("save rates", clearError.message);

  const services = platforms.flatMap((p) => p.services.map((sv, sort) => ({ platform_id: p.id, slug: sv.id, name: sv.name, unit: sv.unit, price: sv.price, sort })));
  if (services.length) {
    const { error } = await s.from("services").insert(services);
    if (error) fail("save rates", error.message);
  }
}
