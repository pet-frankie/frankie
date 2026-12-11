import { PawPrint } from "lucide-react";
import Link from "next/link";

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link href="/" className="inline-flex min-h-[44px] items-center gap-[10px] rounded-[8px]" aria-label="Frankie home">
      <span className="flex size-[32px] items-center justify-center rounded-[9px] bg-[var(--accent)]" aria-hidden="true">
        <PawPrint className="size-[17px] text-white" />
      </span>
      <span className={`text-[19px] font-bold tracking-[-0.3px] ${tone === "light" ? "text-white" : "text-[var(--ink)]"}`}>Frankie</span>
    </Link>
  );
}
