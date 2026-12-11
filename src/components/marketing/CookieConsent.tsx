"use client";

import Link from "next/link";
import posthog from "posthog-js";
import { useSyncExternalStore } from "react";

// Analytics run cookieless until someone accepts (see instrumentation-client.ts). This asks once and remembers.
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const status = () => (posthog.__loaded ? posthog.get_explicit_consent_status() : "granted");

export function CookieConsent() {
  const consent = useSyncExternalStore(subscribe, status, () => "granted");
  if (consent !== "pending") return null;

  const choose = (accept: boolean) => {
    if (accept) posthog.opt_in_capturing();
    else posthog.opt_out_capturing();
    listeners.forEach((l) => l());
  };

  return (
    <section
      aria-label="Cookie choices"
      className="fixed inset-x-[12px] bottom-[12px] z-[60] mx-auto flex max-w-[720px] flex-col gap-[14px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-[18px] shadow-[0_12px_40px_#0000002E] sm:flex-row sm:items-center md:bottom-[20px]"
    >
      <p className="flex-1 text-[15px] leading-[22px] text-[var(--ink)]">
        We use cookies to keep you signed in, and with your OK, to understand how Frankie is used so we can improve it.{" "}
        <Link href="/cookies" className="font-semibold text-[var(--accent)] underline underline-offset-4">
          Cookie Policy
        </Link>
      </p>
      <div className="flex gap-[10px]">
        <button
          type="button"
          onClick={() => choose(false)}
          className="min-h-[44px] flex-1 rounded-[10px] border border-[var(--field-border)] px-[16px] text-[15px] font-semibold text-[var(--ink)] hover:bg-[var(--hover)] sm:flex-none"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className="min-h-[44px] flex-1 rounded-[10px] bg-[var(--accent)] px-[16px] text-[15px] font-semibold text-white hover:bg-[#185a3b] sm:flex-none"
        >
          Accept
        </button>
      </div>
    </section>
  );
}
