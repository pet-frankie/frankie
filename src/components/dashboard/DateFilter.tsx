"use client";

import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { TODAY, addDays, monthName, parseDate, shortDate, toIso, weekday } from "@/lib/format";
import { useDismiss } from "@/components/ui";

type Preset = "today" | "week" | "month" | "year" | "last-year" | "all" | "custom";
type Range = { preset: Preset; year: number; from: number; to: number };

const PRESETS: { id: Exclude<Preset, "custom">; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
  { id: "year", label: "This year" },
  { id: "last-year", label: "Last year" },
  { id: "all", label: "All time" },
];

const NOW = parseDate(TODAY);

function presetRange(p: Exclude<Preset, "custom">): Range {
  if (p === "last-year") return { preset: p, year: NOW.y - 1, from: 0, to: 11 };
  if (p === "today" || p === "week" || p === "month") return { preset: p, year: NOW.y, from: NOW.m, to: NOW.m };
  return { preset: p, year: NOW.y, from: 0, to: 11 };
}

function describe(r: Range): [string, string] {
  const weekStart = addDays(TODAY, -["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].indexOf(weekday(TODAY)));
  switch (r.preset) {
    case "today":
      return ["Today", shortDate(TODAY)];
    case "week":
      return ["This week", `${shortDate(weekStart)} – ${parseDate(addDays(weekStart, 6)).d}`];
    case "month":
      return ["This month", `${monthName(NOW.m)} ${NOW.y}`];
    case "all":
      return ["All time", ""];
    case "year":
    case "last-year":
      return [r.year === NOW.y ? "This year" : r.year === NOW.y - 1 ? "Last year" : "Year", String(r.year)];
    default:
      return ["Custom", r.from === r.to ? `${monthName(r.from)} ${r.year}` : `${monthName(r.from)} – ${monthName(r.to)} ${r.year}`];
  }
}

function summary(r: Range) {
  if (r.preset === "all") return "Every booking in Frankie";
  if (r.preset === "today") return shortDate(TODAY) + `, ${NOW.y}`;
  const end = toIso(r.year, r.to + 1, 0);
  return `${monthName(r.from)} 1 – ${monthName(r.to)} ${parseDate(end).d}, ${r.year}`;
}

export function DateFilter() {
  const [range, setRange] = useState<Range>(presetRange("year"));
  const [draft, setDraft] = useState<Range>(range);
  const [open, setOpen] = useState(false);
  const [pickingEnd, setPickingEnd] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);

  const yearBased = range.preset === "year" || range.preset === "last-year" || range.preset === "custom";
  const canNext = yearBased && range.year < NOW.y;
  const [type, value] = describe(range);

  const shiftYear = (d: number) => setRange((r) => ({ ...r, year: r.year + d, preset: r.preset === "custom" ? "custom" : r.year + d === NOW.y ? "year" : "last-year" }));

  const clickMonth = (m: number) => {
    if (!pickingEnd) {
      setDraft((d) => ({ ...d, preset: "custom", from: m, to: m }));
      setPickingEnd(true);
    } else {
      setDraft((d) => ({ ...d, preset: "custom", from: Math.min(d.from, m), to: Math.max(d.from, m) }));
      setPickingEnd(false);
    }
  };

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center overflow-hidden rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)]">
        <button
          type="button"
          aria-label="Previous year"
          disabled={!yearBased}
          onClick={() => shiftYear(-1)}
          className={`flex items-center justify-center px-[10px] py-[9px] ${yearBased ? "text-[var(--ink)] hover:bg-[var(--bg)]" : "text-[var(--disabled)]"}`}
        >
          <ChevronLeft className="size-[16px]" />
        </button>
        <div className="h-[20px] w-px bg-[var(--line)]" />
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setDraft(range);
            setPickingEnd(false);
            setOpen((o) => !o);
          }}
          className="flex items-center gap-[8px] px-[12px] py-[8px] text-[13px] hover:bg-[var(--bg)]"
        >
          <Calendar className="size-[15px] text-[var(--muted)]" />
          <span className="text-[var(--muted)]">{type}</span>
          {value && <span className="font-bold text-[var(--ink)]">{value}</span>}
          <ChevronDown className="size-[14px] text-[var(--muted)]" />
        </button>
        <div className="h-[20px] w-px bg-[var(--line)]" />
        <button
          type="button"
          aria-label="Next year"
          disabled={!canNext}
          onClick={() => shiftYear(1)}
          className={`flex items-center justify-center px-[10px] py-[9px] ${canNext ? "text-[var(--ink)] hover:bg-[var(--bg)]" : "text-[var(--disabled)]"}`}
        >
          <ChevronRight className="size-[16px]" />
        </button>
      </div>

      {open && (
        <div className="absolute top-[calc(100%+8px)] right-0 z-30 flex w-[calc(100vw-32px)] max-w-[560px] flex-col overflow-hidden rounded-[12px] sm:flex-row bg-[var(--surface)] shadow-[0_12px_32px_#00000024] ring-1 ring-[var(--line)]">
          <div className="flex shrink-0 gap-[2px] overflow-x-auto border-b border-[var(--line)] bg-[var(--table-head)] p-[8px] whitespace-nowrap sm:w-[170px] sm:flex-col sm:overflow-visible sm:border-r sm:border-b-0">
            {PRESETS.map((p) => {
              const on = draft.preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setDraft(presetRange(p.id));
                    setPickingEnd(false);
                  }}
                  className={`flex items-center justify-between rounded-[6px] px-[10px] py-[8px] text-[13px] ${
                    on ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]" : "font-medium text-[var(--ink)] hover:bg-[var(--hover)]"
                  }`}
                >
                  {p.label}
                  {on && <Check className="size-[14px]" />}
                </button>
              );
            })}
            <div className="my-[4px] hidden h-px bg-[var(--line)] sm:block" />
            <button
              type="button"
              onClick={() => {
                setDraft((d) => ({ ...d, preset: "custom" }));
                setPickingEnd(false);
              }}
              className={`rounded-[6px] px-[10px] py-[8px] text-left text-[13px] ${
                draft.preset === "custom" ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]" : "font-medium text-[var(--ink)] hover:bg-[var(--hover)]"
              }`}
            >
              Custom range…
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-[12px] p-[16px]">
            <div className="flex items-center justify-between">
              <button type="button" aria-label="Previous year" onClick={() => setDraft((d) => ({ ...d, preset: "custom", year: d.year - 1 }))} className="rounded-[6px] p-[2px] text-[var(--ink)] hover:bg-[var(--hover)]">
                <ChevronLeft className="size-[16px]" />
              </button>
              <span className="text-[14px] font-bold text-[var(--ink)]">{draft.year}</span>
              <button
                type="button"
                aria-label="Next year"
                disabled={draft.year >= NOW.y}
                onClick={() => setDraft((d) => ({ ...d, preset: "custom", year: d.year + 1 }))}
                className={`rounded-[6px] p-[2px] ${draft.year >= NOW.y ? "text-[var(--disabled)]" : "text-[var(--ink)] hover:bg-[var(--hover)]"}`}
              >
                <ChevronRight className="size-[16px]" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-[6px]">
              {Array.from({ length: 12 }, (_, m) => {
                const inRange = draft.preset !== "all" && m >= draft.from && m <= draft.to;
                const future = draft.year > NOW.y || (draft.year === NOW.y && m > NOW.m);
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={future}
                    onClick={() => clickMonth(m)}
                    className={`rounded-[6px] py-[10px] text-[13px] ${
                      inRange
                        ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                        : future
                          ? "text-[var(--disabled)]"
                          : "font-medium text-[var(--ink)] hover:bg-[var(--hover)]"
                    }`}
                  >
                    {monthName(m)}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[var(--muted)]">{pickingEnd ? "Pick the last month" : summary(draft)}</span>
              <button
                type="button"
                onClick={() => {
                  setRange(draft);
                  setOpen(false);
                }}
                className="rounded-[7px] bg-[var(--accent)] px-[12px] py-[7px] text-[13px] font-semibold text-white hover:brightness-110"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
