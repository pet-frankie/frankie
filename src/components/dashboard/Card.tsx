import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import type { ReactNode } from "react";

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={`flex flex-col rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-[18px] sm:p-[24px] ${className}`}
    >
      {children}
    </section>
  );
}

export function CardTitle({ children, info }: { children: ReactNode; info?: string }) {
  return (
    <div className="flex items-center gap-[6px]">
      <h2 className="text-[16px] font-semibold text-[var(--ink)]">{children}</h2>
      {info && (
        <span title={info} className="text-[var(--muted)]">
          <Info className="size-[14px]" aria-label={info} />
        </span>
      )}
    </div>
  );
}

export function SeeAllLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex size-[28px] items-center justify-center rounded-[7px] border border-[var(--field-border)] text-[var(--ink)] hover:bg-[var(--bg)]"
    >
      <ArrowUpRight className="size-[15px]" />
    </Link>
  );
}
