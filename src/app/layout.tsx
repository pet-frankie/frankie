import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import { ToastHost } from "@/components/ui";
import { Suspense } from "react";
import { DataProvider } from "@/components/DataProvider";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Frankie",
  description:
    "Booking and earnings tracker for pet sitters who work across Rover, Wag and private clients.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrumentSans.variable} h-full antialiased`}>
      <body className="font-primary flex h-full">
        <Sidebar />
        <Suspense fallback={<div aria-busy="true" className="min-w-0 flex-1" />}>
          <DataProvider>
            <div className="min-w-0 flex-1 overflow-auto pb-[64px] md:pb-0">{children}</div>
            <ToastHost />
          </DataProvider>
        </Suspense>
      </body>
    </html>
  );
}
