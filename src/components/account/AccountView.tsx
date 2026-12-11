"use client";

import { Download, LogOut, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import posthog from "posthog-js";
import { deleteAccount } from "@/app/actions";
import { initials } from "@/lib/format";
import { signOutAndReset, useStore } from "@/lib/store";
import { Button } from "@/components/ui";

const SECTION = "flex flex-col gap-[14px] rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-[20px] sm:p-[24px]";

export function AccountView() {
  const { user, clients, bookings, persisted } = useStore();
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <main className="flex max-w-[760px] flex-col gap-[24px] px-4 py-5 md:px-[40px] md:py-[32px]">
      <h1 className="text-[24px] font-bold tracking-[-0.5px] text-[var(--ink)] sm:text-[28px]">Account</h1>

      <section className={SECTION}>
        <div className="flex items-center gap-[14px]">
          <span className="flex size-[48px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[16px] font-bold text-white">
            {user ? initials(user.name) : "?"}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <span className="truncate text-[17px] font-semibold text-[var(--ink)]">{user?.name ?? "Sample data"}</span>
            <span className="truncate text-[13px] text-[var(--muted)]">{user ? `${user.email} · signed in with Google` : "Not signed in"}</span>
          </div>
          {user && (
            <form action={signOutAndReset}>
              <Button type="submit" variant="secondary" className="px-[14px] py-[9px]">
                <LogOut className="size-[15px]" />
                Sign out
              </Button>
            </form>
          )}
        </div>
      </section>

      <section className={SECTION}>
        <div className="flex flex-col gap-[4px]">
          <h2 className="text-[16px] font-semibold text-[var(--ink)]">Your data</h2>
          <p className="text-[14px] leading-[21px] text-[var(--muted)]">
            {clients.length} clients and {bookings.length} bookings. Download a copy of everything Frankie stores for you, including your clients&apos;
            contact details and pet notes.
          </p>
        </div>
        <a
          href="/api/export"
          aria-disabled={!persisted}
          onClick={() => posthog.capture("data_export_requested", { client_count: clients.length, booking_count: bookings.length })}
          className={`inline-flex items-center gap-[8px] self-start rounded-[8px] border border-[var(--field-border)] px-[14px] py-[9px] text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--hover)] ${
            persisted ? "" : "pointer-events-none opacity-50"
          }`}
        >
          <Download className="size-[15px]" />
          Export my data
        </a>
      </section>

      <section className={`${SECTION} border-[#F1C9C4]`}>
        <div className="flex flex-col gap-[4px]">
          <h2 className="text-[16px] font-semibold text-[var(--danger)]">Delete account</h2>
          <p className="text-[14px] leading-[21px] text-[var(--muted)]">
            Permanently deletes your account and all of your clients, pets, bookings and rates. This can&apos;t be undone, so export your data first if
            you might need it.
          </p>
        </div>
        <form
          className="flex flex-col gap-[10px] sm:flex-row sm:items-center"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            startTransition(async () => {
              try {
                await deleteAccount(confirm);
                if (posthog.__loaded) posthog.reset();
              } catch (err) {
                // redirect() after a successful delete also lands here as a special error; Next handles it.
                if (err instanceof Error && !("digest" in err && String(err.digest).startsWith("NEXT_REDIRECT"))) setError(err.message);
                else {
                  // The account is gone and we're heading to /login: record it, then clear the identity.
                  posthog.capture("account_deleted", { client_count: clients.length, booking_count: bookings.length });
                  if (posthog.__loaded) posthog.reset();
                  throw err;
                }
              }
            });
          }}
        >
          <label className="flex flex-1 items-center rounded-[8px] border border-[var(--field-border)] px-[12px] py-[9px] focus-within:border-[var(--danger)]">
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Type DELETE to confirm"
              aria-label="Type DELETE to confirm"
              autoComplete="off"
              className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--muted)]"
            />
          </label>
          <button
            type="submit"
            disabled={confirm !== "DELETE" || pending || !persisted}
            className="inline-flex items-center justify-center gap-[8px] rounded-[8px] bg-[var(--danger)] px-[16px] py-[10px] text-[14px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="size-[15px]" />
            {pending ? "Deleting…" : "Delete my account"}
          </button>
        </form>
        {error && <p className="text-[13px] font-medium text-[var(--danger)]">{error}</p>}
      </section>

      <p className="text-[12px] text-[var(--muted)]">
        <Link href="/privacy" className="hover:underline">
          Privacy Policy
        </Link>{" "}
        ·{" "}
        <Link href="/terms" className="hover:underline">
          Terms of Service
        </Link>{" "}
        · Frankie isn&apos;t affiliated with Rover or Wag.
      </p>
    </main>
  );
}
