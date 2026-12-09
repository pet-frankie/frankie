import { PLATFORM_BG, UPCOMING, UPCOMING_TOTAL } from "@/lib/dashboard-data";
import { Card, SeeAllLink } from "./Card";

export function UpcomingBookings() {
  return (
    <Card className="gap-[18px] xl:w-[340px] xl:shrink-0">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-[var(--ink)]">Next 7 days</h2>
        <div className="flex items-center gap-[12px]">
          <span className="text-[13px] font-semibold text-[var(--accent)]">{UPCOMING_TOTAL}</span>
          <SeeAllLink href="/earnings" label="See all bookings" />
        </div>
      </div>

      {UPCOMING.map((b) => (
        <div key={`${b.date}-${b.client}`} className="flex items-center gap-[12px]">
          <div className="flex w-[40px] shrink-0 flex-col items-center">
            <span className="text-[10px] font-semibold tracking-[0.6px] text-[var(--muted)]">{b.day}</span>
            <span className="text-[18px] font-bold text-[var(--ink)]">{b.date}</span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <span className="text-[14px] font-semibold text-[var(--ink)]">{b.client}</span>
            <span className="text-[12px] text-[var(--muted)]">{b.service}</span>
          </div>
          <span className={`size-[8px] shrink-0 rounded-full ${PLATFORM_BG[b.platform]}`} />
        </div>
      ))}
    </Card>
  );
}
