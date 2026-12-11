"use server";

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "@/lib/supabase/config";

export type WaitlistState = { status: "idle" | "joined" | "already" | "error"; message?: string };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CARE_TYPES = ["Dog walking", "Pet sitting", "Boarding", "Drop-in visits", "Several of these"];

/** Adds an email to the waitlist. Public, so it validates everything and ignores bots that fill the hidden field. */
export async function joinWaitlist(_prev: WaitlistState, form: FormData): Promise<WaitlistState> {
  // Honeypot: people never see this field, simple bots fill it in.
  if (String(form.get("company") ?? "") !== "") return { status: "joined" };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!email) return { status: "error", message: "Enter your email address." };
  if (email.length > 254 || !EMAIL.test(email)) return { status: "error", message: "Enter an email address like name@example.com." };

  const careType = String(form.get("careType") ?? "");
  const source = String(form.get("source") ?? "").slice(0, 40) || null;

  if (!supabaseConfigured) return { status: "error", message: "The waitlist isn't available right now. Please try again later." };

  // Anonymous client: row-level security only allows inserting into the waitlist.
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { error } = await supabase
    .from("waitlist")
    .insert({ email, care_type: CARE_TYPES.includes(careType) ? careType : null, source });

  if (error?.code === "23505") return { status: "already" };
  if (error) {
    console.error("waitlist insert failed", error.code);
    return { status: "error", message: "Something went wrong. Please try again in a minute." };
  }
  return { status: "joined" };
}
