import type { Metadata } from "next";
import { LegalPage, List, Section } from "@/components/legal/LegalPage";
import { CookieSettingsButton } from "@/components/marketing/CookieSettingsButton";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Which cookies Frankie uses, why, and how to change your choice.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Policy" intro="Cookies are small files a website saves in your browser. Here's which ones Frankie uses, why, and how to change your mind.">
      <Section title="Cookies we always use">
        <p>These are needed for Frankie to work, so they can&apos;t be turned off.</p>
        <List
          items={[
            <><b>Sign-in (Supabase).</b> Keeps you signed in to Frankie after you sign in with Google. Named <code>sb-…-auth-token</code>. Lasts until you sign out or the session expires.</>,
            <><b>Your cookie choice (PostHog).</b> Remembers whether you accepted or declined analytics cookies, so we don&apos;t ask again.</>,
          ]}
        />
      </Section>

      <Section title="Analytics cookies, only if you accept">
        <p>
          If you click Accept, PostHog stores an ID in a cookie and in your browser&apos;s local storage so we can see how people use Frankie across visits, for example
          which screens are confusing. Text on screen is masked, so your clients&apos; details aren&apos;t recorded. If you decline, PostHog runs in cookieless mode: it
          counts visits without storing anything in your browser.
        </p>
      </Section>

      <Section title="What we don't use">
        <p>No advertising cookies, no third-party ad trackers, and no social media pixels. Error reports (Sentry) don&apos;t use cookies.</p>
      </Section>

      <Section title="Change your choice">
        <p>You can change your analytics choice at any time. You can also delete cookies in your browser settings; you&apos;ll need to sign in again afterwards.</p>
        <CookieSettingsButton />
      </Section>

      <Section title="Contact">
        <p>
          Questions about cookies: <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>
        </p>
      </Section>
    </LegalPage>
  );
}
