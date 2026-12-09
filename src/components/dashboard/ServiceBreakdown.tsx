"use client";

import { useState } from "react";
import { NET_BY_SERVICE } from "@/lib/dashboard-data";
import { Card, CardTitle } from "./Card";

const SIZE = 150;
const R = SIZE / 2;
const TOTAL = NET_BY_SERVICE.reduce((sum, s) => sum + s.net, 0);
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function point(angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return `${R + R * Math.cos(rad)} ${R + R * Math.sin(rad)}`;
}

const SLICES = NET_BY_SERVICE.reduce<{ start: number; arcs: (typeof NET_BY_SERVICE[number] & { d: string })[] }>(
  (acc, s) => {
    const sweep = (s.net / TOTAL) * 360;
    const end = acc.start + sweep;
    const d = `M ${R} ${R} L ${point(acc.start)} A ${R} ${R} 0 ${sweep > 180 ? 1 : 0} 1 ${point(end)} Z`;
    return { start: end, arcs: [...acc.arcs, { ...s, d }] };
  },
  { start: 0, arcs: [] },
).arcs;

export function ServiceBreakdown() {
  const [hover, setHover] = useState<{ name: string; x: number; y: number } | null>(null);
  const active = SLICES.find((s) => s.name === hover?.name);

  return (
    <Card className="gap-[14px] xl:w-[380px] xl:shrink-0">
      <CardTitle>Net by service</CardTitle>

      <div className="relative flex justify-center">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="size-[150px]"
          onMouseLeave={() => setHover(null)}
          role="img"
          aria-label="Net profit by service"
        >
          {SLICES.map((s) => (
            <path
              key={s.name}
              d={s.d}
              className={`${s.fill} cursor-pointer ${
                hover?.name === s.name ? "stroke-[var(--ink)] stroke-2" : "stroke-white stroke-1"
              }`}
              onMouseMove={(e) => {
                const box = e.currentTarget.ownerSVGElement!.parentElement!.getBoundingClientRect();
                setHover({ name: s.name, x: e.clientX - box.left, y: e.clientY - box.top });
              }}
            />
          ))}
        </svg>

        {active && hover && (
          <div
            className="pointer-events-none absolute z-10 flex flex-col gap-[4px] rounded-[8px] bg-[var(--ink)] px-[12px] py-[10px] shadow-[0_8px_20px_#00000033]"
            style={{ left: hover.x + 14, top: hover.y - 20 }}
          >
            <div className="flex items-center gap-[6px]">
              <span className={`size-[8px] rounded-[2px] ${active.swatch}`} />
              <span className="text-[12px] font-semibold text-white">{active.name}</span>
            </div>
            <span className="whitespace-nowrap text-[14px] font-bold text-white">
              {usd(active.net)} net
            </span>
            <span className="whitespace-nowrap text-[12px] text-[var(--popover-muted)]">
              {Math.round((active.net / TOTAL) * 100)}% of total
            </span>
          </div>
        )}
      </div>

      <ul className="flex flex-col gap-[8px]">
        {NET_BY_SERVICE.map((s) => (
          <li key={s.name} className="flex items-center gap-[8px]">
            <span className={`size-[10px] rounded-[2px] ${s.swatch}`} />
            <span className="flex-1 text-[13px] text-[var(--ink)]">{s.name}</span>
            <span className="w-[64px] text-right text-[13px] font-semibold text-[var(--ink)]">
              {usd(s.net)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
