import { CHART_MAX, CHART_TICKS, MONTHLY_NET, PLATFORMS, PLATFORM_BG } from "@/lib/dashboard-data";
import { Card, CardTitle } from "./Card";

const STACK_ORDER = ["private", "wag", "rover"] as const;
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export function MonthlyNetChart() {
  return (
    <Card className="min-w-0 flex-1 gap-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-[10px]">
        <CardTitle info="Earnings after platform fees, stacked by where the booking came from.">
          Net profit by month
        </CardTitle>
        <div className="flex gap-[14px]">
          {PLATFORMS.map((p) => (
            <div key={p.key} className="flex items-center gap-[6px]">
              <span className={`size-[8px] rounded-[2px] ${PLATFORM_BG[p.key]}`} />
              <span className="text-[12px] text-[var(--ink)]">{p.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-[8px] sm:gap-[12px]">
        <div className="flex h-[240px] w-[30px] shrink-0 sm:w-[36px] flex-col justify-between text-[11px] text-[var(--muted)]">
          {CHART_TICKS.map((t) => (
            <span key={t}>{t === 0 ? "$0" : `$${t / 1000}k`}</span>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-[8px]">
          <div className="relative h-[240px] border-b border-[var(--line)] px-[4px] py-[7px]">
            <div className="pointer-events-none absolute inset-x-0 top-[7px] bottom-[7px] flex flex-col justify-between">
              {CHART_TICKS.map((t) => (
                <div key={t} className={`h-px ${t === 0 || t === CHART_MAX ? "" : "bg-[var(--grid)]"}`} />
              ))}
            </div>
            <div className="relative flex h-full items-end gap-[4px] sm:gap-[8px] lg:gap-[14px]">
              {MONTHLY_NET.map((m) => {
                const total = m.rover + m.wag + m.private;
                return (
                  <div
                    key={m.month}
                    title={`${m.month}${m.partial ? " (so far)" : ""}: ${usd(total)} net`}
                    className={`flex flex-1 flex-col gap-[2px] overflow-hidden rounded-t-[4px] ${
                      m.partial ? "opacity-55" : ""
                    }`}
                  >
                    {STACK_ORDER.map((k) => (
                      <div
                        key={k}
                        className={PLATFORM_BG[k]}
                        style={{ height: `${(m[k] / CHART_MAX) * 226}px` }}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex gap-[4px] px-[4px] sm:gap-[8px] lg:gap-[14px]">
            {MONTHLY_NET.map((m) => (
              <span key={m.month} className="flex-1 text-center text-[10px] text-[var(--muted)] sm:text-[11px]">
                {m.month}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
