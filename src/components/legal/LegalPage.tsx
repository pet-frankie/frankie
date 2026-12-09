import { PawPrint } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="min-h-full flex-1 overflow-auto bg-[var(--bg)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[760px] items-center gap-[10px] px-4 py-[16px] md:px-[24px]">
          <span className="flex size-[30px] items-center justify-center rounded-[8px] bg-[var(--accent)]">
            <PawPrint className="size-[16px] text-white" />
          </span>
          <Link href="/" className="text-[15px] font-bold text-[var(--ink)]">
            Frankie
          </Link>
        </div>
      </header>
      <main className="mx-auto flex max-w-[760px] flex-col gap-[28px] px-4 py-[36px] md:px-[24px]">
        <div className="flex flex-col gap-[8px]">
          <h1 className="text-[30px] font-bold tracking-[-0.6px] text-[var(--ink)]">{title}</h1>
          <p className="text-[13px] text-[var(--muted)]">Last updated {LEGAL.lastUpdated}</p>
          <p className="text-[15px] leading-[24px] text-[var(--muted)]">{intro}</p>
        </div>
        <div className="legal flex flex-col gap-[24px] text-[15px] leading-[24px] text-[var(--ink)]">{children}</div>
        <footer className="border-t border-[var(--line)] pt-[20px] text-[13px] text-[var(--muted)]">
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="hover:underline">
            Terms of Service
          </Link>{" "}
          · Questions: {LEGAL.contactEmail}
        </footer>
      </main>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[8px]">
      <h2 className="text-[18px] font-semibold text-[var(--ink)]">{title}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-[6px] pl-[20px]">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
