import type { ReactNode } from "react";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { LEGAL } from "@/lib/legal";
import { LANDING_PAGE_ON } from "@/lib/site";

export function LegalPage({ title, intro, children, updated = true }: { title: string; intro: string; children: ReactNode; updated?: boolean }) {
  return (
    <div className="min-h-full flex-1 bg-[var(--bg)]">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader landing={LANDING_PAGE_ON} />
      <main id="main" tabIndex={-1} className="mx-auto flex max-w-[760px] flex-col gap-[28px] px-[20px] py-[40px] md:px-[32px] md:py-[56px]">
        <div className="flex flex-col gap-[10px]">
          <h1 className="text-[32px] leading-[1.15] font-bold tracking-[-0.6px] text-[var(--ink)] sm:text-[40px]">{title}</h1>
          {updated && <p className="text-[14px] text-[var(--muted)]">Last updated {LEGAL.lastUpdated}</p>}
          <p className="text-[17px] leading-[27px] text-[var(--muted)]">{intro}</p>
        </div>
        <div className="flex flex-col gap-[28px] text-[16px] leading-[26px] text-[var(--ink)] [&_a]:font-semibold [&_a]:text-[var(--accent)] [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[10px]">
      <h2 className="text-[21px] font-semibold text-[var(--ink)]">{title}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-[8px] pl-[22px]">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
