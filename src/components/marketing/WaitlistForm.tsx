"use client";

import { CircleCheck } from "lucide-react";
import posthog from "posthog-js";
import { useActionState, useEffect, useId, useRef } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/waitlist";

const CARE_TYPES = ["Dog walking", "Pet sitting", "Boarding", "Drop-in visits", "Several of these"];

export function WaitlistForm({ source, tone = "light", withCareType = false }: { source: string; tone?: "light" | "dark"; withCareType?: boolean }) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: "idle" });
  const id = useId();
  const email = useRef<HTMLInputElement>(null);
  const dark = tone === "dark";

  useEffect(() => {
    if (state.status === "error") email.current?.focus();
    if ((state.status === "joined" || state.status === "already") && posthog.__loaded) posthog.capture("waitlist_joined", { source, already: state.status === "already" });
  }, [state, source]);

  if (state.status === "joined" || state.status === "already") {
    return (
      <div role="status" className={`flex items-start gap-[12px] rounded-[14px] p-[18px] ${dark ? "bg-white/10 text-white" : "bg-[var(--accent-soft)] text-[var(--accent)]"}`}>
        <CircleCheck className="mt-[2px] size-[22px] shrink-0" aria-hidden="true" />
        <p className="text-[16px] leading-[24px]">
          <strong className="font-semibold">{state.status === "already" ? "You're already on the list." : "You're on the list!"}</strong>{" "}
          We&apos;ll email you when your spot opens. No spam, ever.
        </p>
      </div>
    );
  }

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const field = dark
    ? "border-white/40 bg-white/10 text-white placeholder:text-white/70 focus:border-white"
    : "border-[var(--field-border)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

  return (
    <form action={action} noValidate className="flex w-full flex-col gap-[10px]" aria-label={source === "hero" ? "Join the Frankie waitlist" : "Get early access to Frankie"}>
      <input type="hidden" name="source" value={source} />
      {/* Honeypot for bots: hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label htmlFor={`${id}-email`} className={`text-[15px] font-semibold ${dark ? "text-white" : "text-[var(--ink)]"}`}>
        Email address
      </label>
      <div className="flex flex-col gap-[10px] sm:flex-row">
        <input
          ref={email}
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          aria-invalid={state.status === "error" || undefined}
          aria-describedby={`${state.status === "error" ? errorId : ""} ${hintId}`.trim()}
          className={`min-h-[52px] min-w-0 flex-1 rounded-[12px] border-[1.5px] px-[16px] text-[16px] outline-none ${field}`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`min-h-[52px] shrink-0 rounded-[12px] px-[22px] text-[16px] font-semibold disabled:opacity-70 ${
            dark ? "bg-white text-[var(--accent)] hover:bg-[#EAF5EE]" : "bg-[var(--accent)] text-white hover:bg-[#185a3b]"
          }`}
        >
          {pending ? "Joining…" : "Join the waitlist"}
        </button>
      </div>

      {withCareType && (
        <div className="flex flex-col gap-[6px]">
          <label htmlFor={`${id}-care`} className={`text-[15px] font-semibold ${dark ? "text-white" : "text-[var(--ink)]"}`}>
            What kind of pet care do you do? <span className={`font-normal ${dark ? "text-white/80" : "text-[var(--muted)]"}`}>(optional)</span>
          </label>
          <select id={`${id}-care`} name="careType" defaultValue="" className={`min-h-[48px] rounded-[12px] border-[1.5px] px-[14px] text-[16px] outline-none ${field}`}>
            <option value="">Choose one</option>
            {CARE_TYPES.map((c) => (
              <option key={c} value={c} className="text-[var(--ink)]">
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {state.status === "error" && (
        <p id={errorId} role="alert" className={`text-[15px] font-semibold ${dark ? "text-[#FFD7D2]" : "text-[var(--danger)]"}`}>
          {state.message}
        </p>
      )}
      <p id={hintId} className={`text-[14px] ${dark ? "text-white/80" : "text-[var(--muted)]"}`}>
        One email when your spot opens. No spam. See our{" "}
        <a href="/privacy" className="underline underline-offset-4">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
