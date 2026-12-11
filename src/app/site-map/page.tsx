import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/legal/LegalPage";
import { LANDING_PAGE_ON } from "@/lib/site";

export const metadata: Metadata = {
  title: "Site map",
  description: "Every page on the Frankie website for pet sitters, dog walkers and cat sitters.",
  alternates: { canonical: "/site-map" },
};

const GROUPS = [
  {
    title: "Frankie",
    links: [
      { href: "/", label: "Home: the earnings tracker for pet sitters" },
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#faq", label: "Frequently asked questions" },
      { href: "/#waitlist", label: "Join the waitlist" },
    ],
  },
  { title: "Your account", links: [{ href: "/login", label: "Sign in" }] },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/cookies", label: "Cookie Policy" },
    ],
  },
];

export default function SiteMapPage() {
  return (
    <LegalPage title="Site map" intro="Every public page on the Frankie website." updated={false}>
      {GROUPS.filter((g) => LANDING_PAGE_ON || g.title !== "Frankie").map((g) => (
        <Section key={g.title} title={g.title}>
          <ul className="flex flex-col gap-[8px]">
            {g.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </Section>
      ))}
      <p className="text-[15px] text-[var(--muted)]">
        For search engines: <a href="/sitemap.xml">sitemap.xml</a>
      </p>
    </LegalPage>
  );
}
