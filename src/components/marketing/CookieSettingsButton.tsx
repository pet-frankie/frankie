"use client";

import posthog from "posthog-js";
import { useState } from "react";

/** Lets someone flip their analytics choice from the Cookie Policy page. */
export function CookieSettingsButton() {
  const [choice, setChoice] = useState<string | null>(null);
  const set = (accept: boolean) => {
    if (!posthog.__loaded) return setChoice("Analytics aren't running on this site right now, so there's nothing to change.");
    if (accept) posthog.opt_in_capturing();
    else posthog.opt_out_capturing();
    setChoice(accept ? "Analytics cookies are on." : "Analytics cookies are off. Analytics will run without cookies.");
  };
  return (
    <div className="flex flex-col gap-[10px]">
      <div className="flex flex-wrap gap-[10px]">
        <button type="button" onClick={() => set(true)} className="min-h-[44px] rounded-[10px] bg-[var(--accent)] px-[16px] text-[15px] font-semibold text-white hover:bg-[#185a3b]">
          Allow analytics cookies
        </button>
        <button type="button" onClick={() => set(false)} className="min-h-[44px] rounded-[10px] border border-[var(--field-border)] bg-[var(--surface)] px-[16px] text-[15px] font-semibold text-[var(--ink)] hover:bg-[var(--hover)]">
          Turn off analytics cookies
        </button>
      </div>
      <p role="status" className="text-[15px] text-[var(--muted)]">
        {choice}
      </p>
    </div>
  );
}
