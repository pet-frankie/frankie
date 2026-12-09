import { KPIS } from "@/lib/dashboard-data";

const cell = "flex flex-col gap-[6px] bg-[var(--surface)] px-[16px] py-[16px] sm:px-[24px] sm:py-[20px]";
const value = "text-[20px] sm:text-[24px] font-bold tracking-[-0.6px] text-[var(--ink)]";

export function KpiStrip() {
  const { netProfit, taxSetAside, rest } = KPIS;
  return (
    <section className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--line)] lg:grid-cols-5">
      <div className={`${cell} col-span-2 lg:col-span-1`}>
        <span className="text-[13px] text-[var(--muted)]">{netProfit.label}</span>
        <span className="text-[32px] font-bold tracking-[-0.6px] text-[var(--ink)]">
          {netProfit.value}
        </span>
        <span className="text-[12px] font-semibold text-[var(--accent)]">{netProfit.delta}</span>
      </div>
      <div className={`${cell} bg-[var(--warning-soft)]`}>
        <span className="text-[13px] font-semibold text-[var(--warning)]">{taxSetAside.label}</span>
        <span className={value}>{taxSetAside.value}</span>
        <span className="text-[12px] text-[var(--muted)]">{taxSetAside.note}</span>
      </div>
      {rest.map((kpi) => (
        <div key={kpi.label} className={cell}>
          <span className="text-[13px] text-[var(--muted)]">{kpi.label}</span>
          <span className={value}>{kpi.value}</span>
          <span
            className={`text-[12px] ${
              kpi.positive ? "font-semibold text-[var(--accent)]" : "text-[var(--muted)]"
            }`}
          >
            {kpi.note}
          </span>
        </div>
      ))}
    </section>
  );
}
