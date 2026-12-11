import Link from "next/link";
import { LEGAL } from "@/lib/legal";
import { LANDING_PAGE_ON } from "@/lib/site";
import { Logo } from "./Logo";

const LINKS = [
  {
    title: "Product",
    items: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#faq", label: "FAQ" },
      { href: "/#waitlist", label: "Join the waitlist" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "Legal",
    items: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/cookies", label: "Cookie Policy" },
      { href: "/site-map", label: "Site map" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-[1200px] gap-[40px] px-[20px] py-[48px] md:grid-cols-[1.4fr_1fr_1fr] md:px-[32px]">
        <div className="flex flex-col gap-[14px]">
          <Logo />
          <p className="max-w-[360px] text-[15px] leading-[24px] text-[var(--muted)]">
            The earnings tracker for pet sitters, dog walkers and cat sitters. See what you keep from every booking.
          </p>
          <p className="text-[15px] text-[var(--muted)]">
            Questions?{" "}
            <a href={`mailto:${LEGAL.contactEmail}`} className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline">
              {LEGAL.contactEmail}
            </a>
          </p>
        </div>
        {LINKS.map((g) =>
          LANDING_PAGE_ON || g.title !== "Product" ? g : { title: "Account", items: g.items.filter((i) => i.href === "/login") },
        ).map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-[13px] font-bold tracking-[1px] text-[var(--ink)] uppercase">{group.title}</h2>
            <ul className="mt-[12px] flex flex-col">
              {group.items.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-[36px] items-center text-[15px] text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-[var(--line)]">
        <p className="mx-auto max-w-[1200px] px-[20px] py-[20px] text-[13px] leading-[20px] text-[var(--muted)] md:px-[32px]">
          © {new Date(LEGAL.lastUpdated).getFullYear()} Frankie. Frankie isn&apos;t affiliated with, endorsed by or sponsored by Rover, Wag or any other pet care
          platform. Their names are trademarks of their owners.
        </p>
      </div>
    </footer>
  );
}
