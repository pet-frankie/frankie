import Link from "next/link";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { LANDING_PAGE_ON } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="min-h-full flex-1 bg-[var(--bg)]">
      <SiteHeader landing={LANDING_PAGE_ON} />
      <main id="main" className="mx-auto flex max-w-[640px] flex-col items-start gap-[16px] px-[20px] py-[96px] md:px-[32px]">
        <p className="text-[14px] font-bold tracking-[1.5px] text-[var(--accent)] uppercase">Page not found</p>
        <h1 className="text-[36px] leading-[1.1] font-bold tracking-[-0.8px] text-[var(--ink)] sm:text-[44px]">This page wandered off.</h1>
        <p className="text-[17px] leading-[27px] text-[var(--muted)]">The link may be old or mistyped. Head back to the home page to learn about Frankie or join the waitlist.</p>
        <Link href="/" className="mt-[8px] inline-flex min-h-[48px] items-center rounded-[12px] bg-[var(--accent)] px-[20px] text-[16px] font-semibold text-white hover:bg-[#185a3b]">
          Go to petfrankie.com
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
