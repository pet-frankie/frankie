import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PawPrint } from "lucide-react";
import { LANDING_PAGE_ON } from "@/lib/site";
import { GoogleSignIn } from "./GoogleSignIn";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: true } };

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-1 items-center justify-center bg-[var(--bg)] px-4 py-10">
      <div className="flex w-full max-w-[400px] flex-col items-center gap-[28px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] px-[28px] py-[36px] text-center sm:px-[40px]">
        <Link href="/" aria-label="Frankie home" className="flex size-[44px] items-center justify-center rounded-[12px] bg-[var(--accent)]">
          <PawPrint className="size-[22px] text-white" aria-hidden="true" />
        </Link>
        <div className="flex flex-col gap-[8px]">
          <h1 className="text-[24px] font-bold tracking-[-0.5px] text-[var(--ink)]">Sign in to Frankie</h1>
          <p className="text-[14px] leading-[21px] text-[var(--muted)]">
            Track bookings and what you actually keep across Rover, Wag and private clients.
          </p>
        </div>
        <Suspense fallback={<div className="h-[46px] w-full" />}>
          <GoogleSignIn />
        </Suspense>
        <p className="text-[12px] leading-[18px] text-[var(--muted)]">
          Your clients and bookings are private to your account. By continuing you agree to the{" "}
          <Link href="/terms" className="font-semibold text-[var(--ink)] hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-semibold text-[var(--ink)] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
        {LANDING_PAGE_ON && (
          <Link href="/" className="text-[13px] font-semibold text-[var(--accent)] hover:underline">
            ← Back to petfrankie.com
          </Link>
        )}
      </div>
    </main>
  );
}
