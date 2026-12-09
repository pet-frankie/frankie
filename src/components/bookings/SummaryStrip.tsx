"use client";

import { Hourglass, Info, PiggyBank } from "lucide-react";
import { useState } from "react";
import { TODAY, monthName, money, parseDate, pct } from "@/lib/format";
import { net, type Booking, type Platform } from "@/lib/seed";
import { platformStyle } from "@/components/ui";

const TAX_RATE = 0.3;

function inMonth(b: Booking, y: number, m: number) {
  const d = parseDate(b.start);
  return d.y === y && d.m === m;
}

export function SummaryStrip({ bookings, platforms }: { bookings: Booking[]; platforms: Platform[] }) {
  const [tip, setTip] = useState(false);
  const { y, m } = parseDate(TODAY);
  const prev = m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 };

  const month = bookings.filter((b) => inMonth(b, y, m));
  const last = bookings.filter((b) => inMonth(b, prev.y, prev.m));
  const sum = (list: Booking[], f: (b: Booking) => number) => list.reduce((s, b) => s + f(b), 0);

  const netNow = sum(month, net);
  const netPrev = sum(last, net);
  const gross = sum(month, (b) => b.price);
  const fees = gross - netNow;
  const pending = month.filter((b) => (b.end ?? b.start) >= TODAY);
  const delta = netPrev === 0 ? null : Math.round(((netNow - netPrev) / netPrev) * 100);
  const tax = netNow * TAX_RATE;

  const split = platforms
    .map((p) => ({ p, value: sum(month.filter((b) => b.platform === p.id), net) }))
    .filter((s) => s.value > 0);

  const stat = "flex flex-col gap-[6px] bg-[var(--surface)] px-[20px] py-[22px]";
  const value = "text-[22px] font-semibold text-[var(--ink)]";
  const sub = "text-[12px] leading-[16px] text-[var(--muted)]";

  return (
    <section className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--line)] @2xl:grid-cols-3 @6xl:grid-cols-[260px_1fr_1fr_1fr_1fr_240px]">
      <div className="col-span-2 flex flex-col gap-[6px] bg-[var(--surface)] px-[24px] py-[22px] @2xl:col-span-1">
        <span className="text-[13px] text-[var(--muted)]">Net profit this month</span>
        <span className="text-[36px] font-bold tracking-[-1px] text-[var(--ink)]">{money(netNow)}</span>
        {delta !== null && (
          <span className={`text-[13px] font-semibold ${delta >= 0 ? "text-[var(--accent)]" : "text-[var(--danger)]"}`}>
            {delta >= 0 ? "+" : "−"}
            {Math.abs(delta)}% vs {monthName(prev.m)}
          </span>
        )}
      </div>

      <div className={`${stat} bg-[var(--warning-soft)] px-[16px]`}>
        <span className="flex items-center gap-[6px] text-[13px] font-semibold text-[var(--warning)]">
          <PiggyBank className="size-[14px]" />
          Save for taxes
          <span title="An estimate at a flat 30% of net, not tax advice. Check your actual rate with a tax professional.">
            <Info className="size-[12px]" aria-label="Estimate, not tax advice" />
          </span>
        </span>
        <span className={value}>{money(tax)}</span>
        <span className={sub}>30% of net · keep {money(netNow - tax)}</span>
      </div>

      <div className={stat}>
        <span className="text-[13px] text-[var(--muted)]">Gross booked</span>
        <span className={value}>{money(gross)}</span>
        <span className={sub}>
          {month.length} booking{month.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className={stat}>
        <span className="text-[13px] text-[var(--muted)]">Platform fees</span>
        <span className={value}>{fees === 0 ? "$0.00" : money(-fees)}</span>
        <span className={sub}>{gross ? ((fees / gross) * 100).toFixed(1) : "0.0"}% of gross</span>
      </div>

      <div className={stat}>
        <span className="flex items-center gap-[6px] text-[13px] text-[var(--muted)]">
          <Hourglass className="size-[13px]" />
          Not completed
        </span>
        <span className={value}>{money(sum(pending, net))}</span>
        <span className={sub}>
          {pending.length} booking{pending.length === 1 ? "" : "s"} · net after fees
        </span>
      </div>

      <div className="relative col-span-2 flex flex-col justify-between gap-[10px] bg-[var(--surface)] px-[20px] py-[22px] @2xl:col-span-1">
        <span className="text-[13px] text-[var(--muted)]">Net by platform</span>
        <div
          className="flex h-[34px] gap-[2px] overflow-hidden rounded-[6px] bg-[var(--line)]"
          onMouseEnter={() => setTip(true)}
          onMouseLeave={() => setTip(false)}
          onFocus={() => setTip(true)}
          onBlur={() => setTip(false)}
          tabIndex={0}
          aria-label="Net by platform"
        >
          {split.map(({ p, value: v }) => (
            <div
              key={p.id}
              className={`flex min-w-[34px] items-center justify-center text-[12px] font-semibold text-white ${platformStyle(p.id).dot}`}
              style={{ flexGrow: v }}
            >
              {pct(v, netNow)}%
            </div>
          ))}
        </div>
        {tip && split.length > 0 && (
          <div className="absolute top-[100px] right-[20px] z-20 flex flex-col gap-[6px] rounded-[8px] bg-[var(--ink)] px-[12px] py-[10px] shadow-[0_8px_20px_#00000033]">
            {split.map(({ p, value: v }) => (
              <div key={p.id} className="flex w-[170px] items-center gap-[8px] text-[12px]">
                <span className={`size-[8px] rounded-full ${platformStyle(p.id).light}`} />
                <span className="font-semibold text-white">{p.name}</span>
                <span className="flex-1" />
                <span className="text-[var(--tip-muted)]">
                  {money(v, { cents: false })} · {pct(v, netNow)}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
