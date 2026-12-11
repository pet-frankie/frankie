import type { Metadata, Viewport } from "next";
import { CookieConsent } from "@/components/marketing/CookieConsent";
import { SITE, SITE_URL } from "@/lib/site";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.title, template: "%s · Frankie" },
  description: SITE.description,
  keywords: SITE.keywords,
  applicationName: "Frankie",
  category: "business",
  openGraph: {
    type: "website",
    siteName: "Frankie",
    url: SITE_URL,
    title: SITE.title,
    description: SITE.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#1E6B47", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrumentSans.variable} h-full antialiased`}>
      <body className="font-primary flex h-full">
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
