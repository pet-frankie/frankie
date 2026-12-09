import { PLATFORM_BG, TOP_CLIENTS } from "@/lib/dashboard-data";
import { Card, SeeAllLink } from "./Card";

export function TopClients() {
  return (
    <Card className="min-w-0 flex-1 gap-[18px]">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-[var(--ink)]">Top clients</h2>
        <SeeAllLink href="/clients" label="See all clients" />
      </div>

      {TOP_CLIENTS.map((c) => (
        <div key={c.name} className="flex items-center gap-[12px]">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[var(--chip)] text-[12px] font-semibold text-[var(--ink)]">
            {c.initials}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <span className="text-[14px] font-semibold text-[var(--ink)]">{c.name}</span>
            <span className="text-[12px] text-[var(--muted)]">{c.meta}</span>
          </div>
          <span className={`size-[8px] shrink-0 rounded-full ${PLATFORM_BG[c.platform]}`} />
          <span className="text-[14px] font-semibold text-[var(--ink)]">{c.net}</span>
        </div>
      ))}
    </Card>
  );
}
