"use client";

import { ArrowRight, FileSpreadsheet, Plus, Tags } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";

/** Shows the dashboard once there are bookings, and a getting-started screen before that. */
export function DashboardGate({ children }: { children: ReactNode }) {
  const { bookings } = useStore();
  return bookings.length ? <>{children}</> : <DashboardEmpty />;
}

function DashboardEmpty() {
  const router = useRouter();
  const { user, platforms, requestBooking } = useStore();
  const firstName = user?.name.split(/\s+/)[0];
  const hasRates = platforms.some((p) => p.services.length > 0);

  const open = (rates: boolean) => {
    requestBooking(rates ? { rates: true } : {});
    router.push("/earnings");
  };

  const steps = [
    {
      icon: Tags,
      title: "Set your rates",
      body: "Save what you charge on Rover, Wag and private clients. Prices, fees and net profit fill in for you.",
      action: <StepButton onClick={() => open(true)}>{hasRates ? "Review rates" : "Set up rates"}</StepButton>,
      done: hasRates,
    },
    {
      icon: FileSpreadsheet,
      title: "Import past bookings",
      body: "Bring in an Excel or CSV export and match the columns. Your history shows up here right away.",
      action: (
        <Link href="/import" className={STEP_BUTTON}>
          Import a file
          <ArrowRight className="size-[15px]" />
        </Link>
      ),
    },
    {
      icon: Plus,
      title: "Or add a booking",
      body: "Start fresh with your next sit or walk. You can add the rest any time.",
      action: <StepButton onClick={() => open(false)}>Add booking</StepButton>,
    },
  ];

  return (
    <main className="flex min-h-full items-center justify-center px-4 py-8 md:px-[40px] md:py-[64px]">
      <div className="flex w-full max-w-[720px] flex-col gap-[28px]">
        <div className="flex flex-col gap-[8px]">
          <span className="text-[12px] font-semibold tracking-[1.2px] text-[var(--accent)]">DASHBOARD</span>
          <h1 className="text-[26px] font-bold tracking-[-0.6px] text-[var(--ink)] md:text-[30px]">
            {firstName ? `Welcome to Frankie, ${firstName}` : "Welcome to Frankie"}
          </h1>
          <p className="text-[15px] leading-[23px] text-[var(--muted)]">
            Your earnings, taxes to set aside and top clients show up here once you have bookings.
          </p>
        </div>

        <ol className="flex flex-col overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--surface)]">
          {steps.map((s) => (
            <li key={s.title} className="flex flex-col gap-[14px] border-b border-[var(--line)] p-[20px] last:border-b-0 sm:flex-row sm:items-center sm:gap-[16px] sm:p-[24px]">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)]">
                <s.icon className="size-[19px]" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <span className="flex items-center gap-[8px] text-[15px] font-semibold text-[var(--ink)]">
                  {s.title}
                  {s.done && <span className="rounded-[10px] bg-[var(--accent-soft)] px-[8px] py-[2px] text-[11px] font-semibold text-[var(--accent)]">Done</span>}
                </span>
                <span className="text-[13px] leading-[19px] text-[var(--muted)]">{s.body}</span>
              </span>
              <span className="shrink-0">{s.action}</span>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}

const STEP_BUTTON =
  "inline-flex items-center gap-[8px] rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[14px] py-[9px] text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--hover)]";

function StepButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={STEP_BUTTON}>
      {children}
      <ArrowRight className="size-[15px]" />
    </button>
  );
}
