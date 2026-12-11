"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { NAV } from "@/lib/site";
import { Logo } from "./Logo";

/** `landing` is false while the landing page is offline: hide links that point into it. */
export function SiteHeader({ landing = true }: { landing?: boolean }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--surface)]/85">
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center gap-[24px] px-[20px] md:px-[32px]">
        <Logo />
        <nav aria-label="Main" className="hidden flex-1 md:block">
          <ul className="flex items-center gap-[4px]">
            {(landing ? NAV : []).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-[44px] items-center rounded-[8px] px-[12px] text-[15px] font-medium text-[var(--ink)] hover:bg-[var(--hover)]">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-[8px] md:ml-0">
          <Link href="/login" className="hidden min-h-[44px] items-center rounded-[8px] px-[12px] text-[15px] font-medium text-[var(--ink)] hover:bg-[var(--hover)] sm:inline-flex">
            Sign in
          </Link>
          <Link
            href={landing ? "/#waitlist" : "/login"}
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--accent)] px-[16px] text-[15px] font-semibold text-white hover:bg-[#185a3b]"
          >
            {landing ? "Join the waitlist" : "Sign in"}
          </Link>
          <button
            ref={button}
            type="button"
            className="inline-flex size-[44px] items-center justify-center rounded-[10px] text-[var(--ink)] hover:bg-[var(--hover)] md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-[22px]" aria-hidden="true" /> : <Menu className="size-[22px]" aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav id={menuId} aria-label="Main" hidden={!open} className="border-t border-[var(--line)] bg-[var(--surface)] md:hidden">
        <ul className="flex flex-col px-[12px] py-[8px]">
          {[...(landing ? NAV : []), { href: "/login", label: "Sign in" }].map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[48px] items-center rounded-[8px] px-[12px] text-[16px] font-medium text-[var(--ink)] hover:bg-[var(--hover)]"
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
