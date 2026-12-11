import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, List, Section } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using Frankie, the earnings tracker for pet sitters.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={`These terms are an agreement between you and ${LEGAL.operator} ("we", "us") about using Frankie. By signing in, you agree to them.`}
    >
      <Section title="Who can use Frankie">
        <p>You must be at least 18 and able to enter a contract. You&apos;re responsible for activity on your account and for keeping your Google account secure.</p>
      </Section>

      <Section title="Your data and your clients' data">
        <p>
          You own the information you put into Frankie. You give us permission to store and process it only to provide the service, as described in the{" "}
          <Link href="/privacy" className="font-semibold text-[var(--accent)] hover:underline">
            Privacy Policy
          </Link>
          . You confirm you have your clients&apos; permission, or another lawful reason, to store their names, contact details, addresses and pet information in Frankie.
        </p>
      </Section>

      <Section title="Not tax, financial or legal advice">
        <p>
          Figures in Frankie, including net profit, platform fees and the &ldquo;Save for taxes&rdquo; amount, are estimates based on what you enter and simple
          assumptions (for example a flat 30% set-aside). They aren&apos;t tax, accounting, financial or legal advice. Check your actual obligations with a qualified
          professional.
        </p>
      </Section>

      <Section title="Other platforms">
        <p>
          Frankie isn&apos;t affiliated with, endorsed by or sponsored by Rover, Wag or any other pet-care platform. Their names are trademarks of their owners and are
          used only to describe where your bookings come from. Make sure your use of those platforms, including exporting your data from them, follows their terms.
        </p>
      </Section>

      <Section title="Acceptable use">
        <List
          items={[
            "Don't break the law, or store data you have no right to store.",
            "Don't try to access other people's accounts or data, probe or overload our systems, or get around security measures.",
            "Don't resell or copy the service.",
          ]}
        />
      </Section>

      <Section title="The service">
        <p>
          Frankie is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without warranties of any kind. We may change or stop features, and we may suspend
          accounts that break these terms. Keep your own copies of important records; you can export your data at any time.
        </p>
      </Section>

      <Section title="Limitation of liability">
        <p>
          To the fullest extent the law allows, we aren&apos;t liable for indirect, incidental, special or consequential damages, or for lost profits, revenue or data. Our total
          liability for any claim about Frankie is limited to the greater of the amount you paid us in the 12 months before the claim, or $50.
        </p>
      </Section>

      <Section title="Ending your account">
        <p>You can delete your account at any time from Account → Delete account. We may end or suspend access if you break these terms or if we shut down the service, and we&apos;ll give reasonable notice where we can.</p>
      </Section>

      <Section title="Changes and law">
        <p>
          We may update these terms; we&apos;ll update the date above and tell you in the app before significant changes take effect.
          {LEGAL.governingState && ` These terms are governed by the laws of the State of ${LEGAL.governingState}, USA.`}
        </p>
      </Section>

      <Section title="Contact">
        <p>{LEGAL.contactEmail}</p>
      </Section>
    </LegalPage>
  );
}
