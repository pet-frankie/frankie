import { AvgProfitTable } from "@/components/dashboard/AvgProfitTable";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { DateFilter } from "@/components/dashboard/DateFilter";
import { KpiStrip } from "@/components/dashboard/KpiStrip";
import { MonthlyNetChart } from "@/components/dashboard/MonthlyNetChart";
import { ServiceBreakdown } from "@/components/dashboard/ServiceBreakdown";
import { TopClients } from "@/components/dashboard/TopClients";
import { UpcomingBookings } from "@/components/dashboard/UpcomingBookings";

export default function DashboardPage() {
  return (
    <DashboardGate>
      <main className="flex flex-col gap-[24px] px-4 py-5 md:px-[40px] md:py-[32px]">
        <header className="flex items-center justify-end">
          <DateFilter />
        </header>
        <KpiStrip />
        <div className="flex flex-col gap-[24px] xl:flex-row">
          <MonthlyNetChart />
          <ServiceBreakdown />
        </div>
        <div className="flex flex-col gap-[24px] xl:flex-row">
          <AvgProfitTable />
          <TopClients />
          <UpcomingBookings />
        </div>
      </main>
    </DashboardGate>
  );
}
