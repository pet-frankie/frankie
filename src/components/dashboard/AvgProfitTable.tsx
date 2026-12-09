import { Lightbulb } from "lucide-react";
import { AVG_INSIGHT, AVG_PROFIT } from "@/lib/dashboard-data";
import { Card, CardTitle } from "./Card";

export function AvgProfitTable() {
  return (
    <Card className="min-w-0 flex-1 gap-[14px]">
      <CardTitle info="Average net earnings per booking, after platform fees.">
        Average profit per service
      </CardTitle>

      <table className="w-full">
        <thead>
          <tr className="border-b border-[var(--line)] text-[12px] font-semibold text-[var(--muted)]">
            <th className="pb-[10px] text-left font-semibold">Service</th>
            <th className="w-[80px] pb-[10px] text-right font-semibold">Avg net</th>
          </tr>
        </thead>
        <tbody>
          {AVG_PROFIT.map((row) => (
            <tr key={row.service} className="border-b border-[var(--line)] text-[14px] text-[var(--ink)]">
              <td className="py-[12px] font-semibold">{row.service}</td>
              <td className="py-[12px] text-right font-bold">{row.avg}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex gap-[10px] rounded-[10px] bg-[var(--accent-soft)] p-[14px] text-[var(--accent)]">
        <Lightbulb className="size-[16px] shrink-0" />
        <p className="text-[13px] leading-[1.45]">{AVG_INSIGHT}</p>
      </div>
    </Card>
  );
}
