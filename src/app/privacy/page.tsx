import type { Metadata } from "next";
import { LegalPage, List, Section } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Frankie collects, uses and protects pet sitters' data and their clients' information.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`Frankie helps pet sitters track bookings and earnings. This policy explains what Frankie stores, why, and the choices you have. Frankie is run by ${LEGAL.operator} ("we", "us").`}
    >
      <Section title="What we collect">
        <List
          items={[
            <><b>Your account.</b> When you sign in with Google we receive your name, email address and a Google account ID. We never see your Google password.</>,
            <><b>What you enter.</b> Your clients&apos; names, phone numbers, email and home addresses; your clients&apos; pets and care notes; your bookings, prices, platform fees and service rates.</>,
            <><b>Waitlist.</b> If you join the waitlist: your email address and, if you tell us, the kind of pet care you do.</>,
            <><b>Usage and error data.</b> How the site and app are used (pages viewed, buttons clicked) and error reports when something breaks. Text on screen, such as your clients&apos; names, is masked before it&apos;s recorded.</>,
            <><b>Technical data.</b> Cookies that keep you signed in, and standard server logs (such as IP address and browser type) kept by our providers for security and troubleshooting. See the <a href="/cookies">Cookie Policy</a>.</>,
          ]}
        />
      </Section>

      <Section title="How we use it">
        <p>To run Frankie for you: to show your bookings and earnings, fill in prices and fees, and keep your account secure. We use waitlist emails only to tell you about access to Frankie. We use usage and error data to find bugs and improve the product. We don&apos;t sell your data, share it for advertising, or use it to train AI models.</p>
      </Section>

      <Section title="Your clients' information">
        <p>When you add your clients&apos; details, you decide what to store and why; we store and process it on your behalf to provide the service. You&apos;re responsible for having your clients&apos; permission or another lawful reason to keep their information, and for keeping it accurate.</p>
      </Section>

      <Section title="Who else handles your data">
        <p>We use a small number of providers to run Frankie. They only process data to provide their service to us:</p>
        <List
          items={[
            "Supabase: database, sign-in and the waitlist",
            "Vercel: website hosting",
            "Google: sign-in with your Google account",
            "PostHog: product analytics (with cookies only if you accept them)",
            "Sentry: error monitoring",
          ]}
        />
      </Section>

      <Section title="How we protect it">
        <p>Data is encrypted in transit (HTTPS). Each account can only read and change its own data, which the database enforces. Access to production systems is limited to the people who run Frankie. No system is perfectly secure; if a breach affects your data, we&apos;ll notify you as required by law.</p>
      </Section>

      <Section title="How long we keep it">
        <p>Your data stays until you delete it or delete your account. Deleting your account (Account → Delete account) removes your data right away; copies in our providers&apos; backups are removed within 30 days.</p>
      </Section>

      <Section title="Your choices and rights">
        <List
          items={[
            "Export a copy of all your data from Account → Export my data.",
            "Correct your data at any time in the app.",
            "Delete your account and data from Account → Delete account.",
            `Ask us anything about your data, or make a request under privacy laws such as the CCPA or GDPR, by emailing ${LEGAL.contactEmail}. We won't treat you differently for using these rights.`,
          ]}
        />
      </Section>

      <Section title="Cookies">
        <p>
          Frankie uses cookies to keep you signed in. Analytics cookies are used only if you accept them; otherwise analytics run without cookies. We don&apos;t use
          advertising cookies. Details and your choices are in the <a href="/cookies">Cookie Policy</a>.
        </p>
      </Section>

      <Section title="Children">
        <p>Frankie is a business tool for adults and isn&apos;t meant for anyone under 18. We don&apos;t knowingly collect data from children.</p>
      </Section>

      <Section title="Changes">
        <p>If we change this policy in a way that matters, we&apos;ll update the date above and tell you in the app before the change takes effect.</p>
      </Section>

      <Section title="Contact">
        <p>{LEGAL.contactEmail}</p>
      </Section>
    </LegalPage>
  );
}
