import { CalendarCheck, Calculator, FileSpreadsheet, Lock, PiggyBank, Repeat, Smartphone, Tags, Users } from "lucide-react";
import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import addBookingImg from "@/assets/product/add-booking.png";
import clientImg from "@/assets/product/client.png";
import dashboardImg from "@/assets/product/dashboard.png";
import earningsImg from "@/assets/product/earnings.png";
import mobileDashboardImg from "@/assets/product/mobile-dashboard.png";
import mobileEarningsImg from "@/assets/product/mobile-earnings.png";
import ratesImg from "@/assets/product/rates.png";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { FAQS, SITE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Frankie | Earnings tracker for pet sitters, dog walkers & cat sitters" },
  description: SITE.description,
  alternates: { canonical: "/" },
};

const FEATURES: { title: string; body: string; points: string[]; img: StaticImageData; alt: string }[] = [
  {
    title: "See what you actually keep from every booking",
    body: "Rover takes a cut, Wag takes a bigger one, and private clients pay you directly. Frankie puts every pet sitting, dog walking and boarding booking in one list and shows your net profit after platform fees.",
    points: ["Net profit for each booking and each month", "Split by platform, so you know who pays best", "Filter, bulk edit and fix anything inline"],
    img: earningsImg,
    alt: "Frankie's Earnings screen: $737 net profit this month, $221.10 to save for taxes, platform fees of $153, and a list of dog sitting and cat sitting bookings with client, pet, platform and net profit.",
  },
  {
    title: "Bookings that price themselves",
    body: "Save your rates once per platform. When you add a booking, pick the client and Frankie fills in the pet, platform, service, price and fee, then works out nights times your nightly rate.",
    points: ["Client and pet suggestions as you type", "Repeat weekly walks or drop-in visits in one go", "New client? Add them right from the booking"],
    img: addBookingImg,
    alt: "Adding a booking in Frankie: Jordan Lee and Biscuit the dog on Rover, boarding at $60 a night for 4 nights, $240 minus a 20% fee for $192 net profit and $57.60 to save for taxes.",
  },
  {
    title: "Know what to set aside for taxes",
    body: "Pet sitting income doesn't come with withholding. Frankie estimates how much of your net to put away and shows your year at a glance: monthly earnings, your best services and your top clients.",
    points: ["Monthly net profit by platform", "Average profit per service type", "Your top clients and the next 7 days"],
    img: dashboardImg,
    alt: "Frankie's dashboard: $38,420 net profit for 2026, $11,526 to save for taxes, a bar chart of monthly net profit by platform, net by service, top clients and upcoming bookings.",
  },
  {
    title: "Every client and pet, remembered",
    body: "Keep contact details, pets and care notes together, and see each client's lifetime value and booking history. Handy when a regular asks for a last-minute cat sitting visit.",
    points: ["Care notes for every pet", "Lifetime net and average per booking", "Start a new booking from the client"],
    img: clientImg,
    alt: "A client profile in Frankie: Jordan Lee on Rover, contact details, $2,410 lifetime net from 18 bookings, Biscuit the golden retriever with care notes, and recent boarding bookings.",
  },
];

const EXTRAS = [
  { icon: Tags, title: "Rates per platform", body: "Different prices on Rover, Wag and private clients? Frankie keeps them apart." },
  { icon: FileSpreadsheet, title: "Import your history", body: "Bring past bookings from an Excel or CSV file and match the columns in a minute." },
  { icon: Repeat, title: "Repeat bookings", body: "Set up a weekly dog walk or regular drop-in once and stop retyping it." },
  { icon: Calculator, title: "Fees done for you", body: "Platform fees are calculated on every booking, and you can override any of them." },
  { icon: Smartphone, title: "Built for your phone", body: "Log a visit between walks. Every screen is designed for small screens first." },
  { icon: Lock, title: "Private by default", body: "Your clients and earnings are visible only to you. Export or delete it all anytime." },
];

const STEPS = [
  { icon: Tags, title: "Add your rates", body: "Tell Frankie what you charge for boarding, house sitting, dog walking and drop-ins on each platform." },
  { icon: CalendarCheck, title: "Log or import bookings", body: "Add new bookings in seconds, or import your past pet sitting jobs from a spreadsheet." },
  { icon: PiggyBank, title: "See what you keep", body: "Watch net profit, fees and your tax set-aside update with every booking." },
];

function Screenshot({ src, alt, priority, sizes }: { src: StaticImageData; alt: string; priority?: boolean; sizes: string }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_24px_60px_-20px_#16201B40]">
      <div className="flex h-[28px] items-center gap-[6px] border-b border-[var(--line)] bg-[var(--table-head)] px-[12px]" aria-hidden="true">
        <span className="size-[9px] rounded-full bg-[#E3E7E4]" />
        <span className="size-[9px] rounded-full bg-[#E3E7E4]" />
        <span className="size-[9px] rounded-full bg-[#E3E7E4]" />
      </div>
      <Image src={src} alt={alt} sizes={sizes} priority={priority} placeholder="blur" className="h-auto w-full" />
    </div>
  );
}

function PhoneShot({ src, alt, className = "" }: { src: StaticImageData; alt: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[28px] border-[6px] border-[#16201B] bg-[#16201B] shadow-[0_24px_60px_-18px_#16201B66] ${className}`}>
      <Image src={src} alt={alt} sizes="(min-width: 1024px) 240px, 45vw" placeholder="blur" className="h-auto w-full rounded-[22px]" />
    </div>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "Frankie", url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "Frankie", url: SITE_URL, publisher: { "@id": `${SITE_URL}/#org` } },
    {
      "@type": "SoftwareApplication",
      name: "Frankie",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      description: SITE.description,
      audience: { "@type": "Audience", audienceType: "Pet sitters, dog walkers and cat sitters" },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

export default function LandingPage() {
  return (
    <div className="min-h-full flex-1 overflow-x-clip bg-[var(--bg)]">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {/* Hero */}
        <section aria-labelledby="hero-title" className="mx-auto grid max-w-[1200px] items-center gap-[48px] px-[20px] pt-[48px] pb-[64px] md:px-[32px] md:pt-[72px] lg:grid-cols-[1fr_1.15fr] lg:gap-[56px] lg:pb-[96px]">
          <div className="flex flex-col gap-[24px]">
            <p className="inline-flex w-fit items-center gap-[8px] rounded-full bg-[var(--accent-soft)] px-[14px] py-[6px] text-[14px] font-semibold text-[var(--accent)]">
              <Users className="size-[16px]" aria-hidden="true" />
              For pet sitters, dog walkers and cat sitters
            </p>
            <h1 id="hero-title" className="text-[40px] leading-[1.05] font-bold tracking-[-1.2px] text-[var(--ink)] sm:text-[52px] lg:text-[60px]">
              Know what you really earn from pet sitting.
            </h1>
            <p className="max-w-[560px] text-[18px] leading-[28px] text-[var(--muted)] sm:text-[19px] sm:leading-[30px]">
              Frankie tracks every dog sitting, cat sitting, dog walking and boarding booking across Rover, Wag and your private clients, then shows what you keep after
              platform fees and what to set aside for taxes.
            </p>
            <div id="waitlist" className="max-w-[560px] scroll-mt-[96px]">
              <WaitlistForm source="hero" />
            </div>
          </div>
          <div className="relative">
            <Screenshot
              src={dashboardImg}
              priority
              sizes="(min-width: 1200px) 640px, (min-width: 1024px) 55vw, 100vw"
              alt="Frankie's dashboard for a pet sitter: $38,420 net profit in 2026, $11,526 to save for taxes, monthly earnings by platform, and top clients."
            />
            <PhoneShot
              src={mobileEarningsImg}
              alt="Frankie on a phone: this month's net profit of $737, the tax set-aside, platform fees and a dog sitting booking."
              className="absolute -bottom-[28px] -left-[12px] hidden w-[180px] sm:block lg:-left-[40px] lg:w-[200px]"
            />
          </div>
        </section>

        {/* Platforms */}
        <section aria-label="Works with how you already book" className="border-y border-[var(--line)] bg-[var(--surface)]">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-[12px] px-[20px] py-[24px] text-center md:flex-row md:justify-center md:gap-[28px] md:px-[32px]">
            <p className="text-[15px] font-semibold text-[var(--muted)]">Works with how you already book</p>
            <ul className="flex flex-wrap justify-center gap-[10px]">
              {["Rover", "Wag", "Private clients", "Any other platform"].map((p) => (
                <li key={p} className="rounded-full border border-[var(--line)] px-[14px] py-[6px] text-[15px] font-semibold text-[var(--ink)]">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Features */}
        <section id="features" aria-labelledby="features-title" className="mx-auto max-w-[1200px] scroll-mt-[80px] px-[20px] py-[72px] md:px-[32px] md:py-[104px]">
          <div className="mx-auto flex max-w-[720px] flex-col gap-[14px] text-center">
            <p className="text-[14px] font-bold tracking-[1.5px] text-[var(--accent)] uppercase">Features</p>
            <h2 id="features-title" className="text-[32px] leading-[1.15] font-bold tracking-[-0.8px] text-[var(--ink)] sm:text-[42px]">
              Run your pet care business like a business
            </h2>
            <p className="text-[18px] leading-[28px] text-[var(--muted)]">
              Your bookings, rates, clients and pets in one place, so you spend less time on spreadsheets and more time with the animals.
            </p>
          </div>

          <div className="mt-[56px] flex flex-col gap-[72px] md:mt-[80px] md:gap-[112px]">
            {FEATURES.map((f, i) => (
              <article key={f.title} className="grid items-center gap-[32px] lg:grid-cols-2 lg:gap-[64px]">
                <div className={`flex flex-col gap-[16px] ${i % 2 ? "lg:order-2" : ""}`}>
                  <h3 className="text-[26px] leading-[1.2] font-bold tracking-[-0.5px] text-[var(--ink)] sm:text-[32px]">{f.title}</h3>
                  <p className="text-[17px] leading-[27px] text-[var(--muted)]">{f.body}</p>
                  <ul className="mt-[4px] flex flex-col gap-[10px]">
                    {f.points.map((p) => (
                      <li key={p} className="flex items-start gap-[10px] text-[16px] leading-[24px] text-[var(--ink)]">
                        <span className="mt-[9px] size-[7px] shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={i % 2 ? "lg:order-1" : ""}>
                  <Screenshot src={f.img} alt={f.alt} sizes="(min-width: 1200px) 560px, (min-width: 1024px) 46vw, 100vw" />
                </div>
              </article>
            ))}
          </div>

          <ul className="mt-[80px] grid gap-[16px] sm:grid-cols-2 lg:grid-cols-3" aria-label="More features">
            {EXTRAS.map((e) => (
              <li key={e.title} className="flex flex-col gap-[10px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-[22px]">
                <span className="flex size-[40px] items-center justify-center rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)]" aria-hidden="true">
                  <e.icon className="size-[20px]" />
                </span>
                <h3 className="text-[18px] font-semibold text-[var(--ink)]">{e.title}</h3>
                <p className="text-[16px] leading-[24px] text-[var(--muted)]">{e.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Mobile */}
        <section aria-labelledby="mobile-title" className="bg-[var(--accent)] text-white">
          <div className="mx-auto grid max-w-[1200px] items-center gap-[40px] px-[20px] py-[72px] md:px-[32px] lg:grid-cols-[1fr_1fr] lg:py-[96px]">
            <div className="flex flex-col gap-[16px]">
              <p className="text-[14px] font-bold tracking-[1.5px] text-[#B9E7CC] uppercase">On your phone</p>
              <h2 id="mobile-title" className="text-[32px] leading-[1.15] font-bold tracking-[-0.8px] sm:text-[42px]">
                Log a walk before you&apos;ve unclipped the leash
              </h2>
              <p className="max-w-[520px] text-[18px] leading-[28px] text-[#DCEFE4]">
                Pet sitting doesn&apos;t happen at a desk. Frankie works in your phone&apos;s browser with screens made for one-handed use between dog walks and drop-in visits.
              </p>
            </div>
            <div className="flex items-end justify-center gap-[16px] sm:gap-[24px]">
              <PhoneShot
                src={mobileDashboardImg}
                alt="Frankie's dashboard on a phone, showing net profit and taxes to set aside for the year."
                className="w-[46%] max-w-[240px]"
              />
              <PhoneShot
                src={mobileEarningsImg}
                alt="Frankie's earnings on a phone, showing this month's net profit, fees and a booking card."
                className="w-[46%] max-w-[240px] translate-y-[-24px]"
              />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" aria-labelledby="how-title" className="mx-auto max-w-[1200px] scroll-mt-[80px] px-[20px] py-[72px] md:px-[32px] md:py-[104px]">
          <div className="grid items-center gap-[48px] lg:grid-cols-[1fr_1.1fr] lg:gap-[64px]">
            <div className="flex flex-col gap-[14px]">
              <p className="text-[14px] font-bold tracking-[1.5px] text-[var(--accent)] uppercase">How it works</p>
              <h2 id="how-title" className="text-[32px] leading-[1.15] font-bold tracking-[-0.8px] text-[var(--ink)] sm:text-[42px]">
                Set up in about five minutes
              </h2>
              <ol className="mt-[16px] flex flex-col gap-[24px]">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-[16px]">
                    <span className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[17px] font-bold text-white" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div className="flex flex-col gap-[4px]">
                      <h3 className="text-[19px] font-semibold text-[var(--ink)]">
                        <span className="sr-only">Step {i + 1}: </span>
                        {s.title}
                      </h3>
                      <p className="text-[16px] leading-[25px] text-[var(--muted)]">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <Screenshot
              src={ratesImg}
              sizes="(min-width: 1200px) 600px, (min-width: 1024px) 52vw, 100vw"
              alt="Frankie's Service rates panel: a 20% Rover service fee and prices for boarding, house sitting, drop-in visits, dog walking and doggy day care, with what you keep after fees."
            />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-[80px] border-t border-[var(--line)] bg-[var(--surface)]">
          <div className="mx-auto max-w-[820px] px-[20px] py-[72px] md:px-[32px] md:py-[104px]">
            <p className="text-[14px] font-bold tracking-[1.5px] text-[var(--accent)] uppercase">FAQ</p>
            <h2 id="faq-title" className="mt-[12px] text-[32px] leading-[1.15] font-bold tracking-[-0.8px] text-[var(--ink)] sm:text-[42px]">
              Questions from pet sitters
            </h2>
            <div className="mt-[32px] flex flex-col">
              {FAQS.map((f) => (
                <details key={f.q} className="group border-b border-[var(--line)]">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-[16px] py-[16px] text-[18px] font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
                    <h3>{f.q}</h3>
                    <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-[var(--hover)] text-[20px] leading-none text-[var(--accent)] transition-transform group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="pb-[20px] text-[17px] leading-[27px] text-[var(--muted)]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section aria-labelledby="cta-title" className="bg-[var(--ink)]">
          <div className="mx-auto grid max-w-[1200px] items-center gap-[32px] px-[20px] py-[72px] md:px-[32px] lg:grid-cols-[1fr_1fr] lg:py-[96px]">
            <div className="flex flex-col gap-[14px]">
              <h2 id="cta-title" className="text-[32px] leading-[1.15] font-bold tracking-[-0.8px] text-white sm:text-[42px]">
                Get early access to Frankie
              </h2>
              <p className="max-w-[520px] text-[18px] leading-[28px] text-[#C9D1CC]">
                We&apos;re opening Frankie to pet sitters in small groups. Join the waitlist and tell us what kind of pet care you do.
              </p>
            </div>
            <WaitlistForm source="footer" tone="dark" withCareType />
          </div>
        </section>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
