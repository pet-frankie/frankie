"use client";

import { Calendar, ChevronDown, ListFilter } from "lucide-react";
import { useRef, useState } from "react";
import type { Booking, Platform } from "@/lib/seed";
import { Button, Checkbox, PlatformDot, useDismiss } from "@/components/ui";
import { DATE_PRESETS, NO_FILTERS, applyFilters, presetRange, type Filters } from "./filters";

const SECTION = "flex flex-col gap-[10px] border-b border-[var(--line)] px-[18px] py-[16px]";
const TITLE = "text-[12px] font-bold tracking-[0.6px] text-[var(--muted)]";

export function FiltersPopover({
  value,
  onApply,
  bookings,
  platforms,
  query,
}: {
  value: Filters;
  onApply: (f: Filters) => void;
  bookings: Booking[];
  platforms: Platform[];
  query: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);

  const active = (value.date ? 1 : 0) + (value.sources.length ? 1 : 0) + (value.service ? 1 : 0);
  const services = [...new Set(platforms.flatMap((p) => p.services.map((s) => s.name)))];
  const count = applyFilters(bookings, draft, query).length;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setDraft(value);
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        className={`flex items-center gap-[8px] rounded-[8px] border border-[var(--field-border)] px-[12px] py-[8px] text-[13px] font-semibold text-[var(--ink)] ${
          active ? "bg-[var(--filter-active)]" : "bg-[var(--surface)] hover:bg-[var(--hover)]"
        }`}
      >
        <ListFilter className="size-[15px]" />
        Filters
        {active > 0 && (
          <span className="flex size-[18px] items-center justify-center rounded-full bg-[var(--accent)] text-[11px] font-bold text-white">
            {active}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 bottom-[76px] z-40 flex max-h-[calc(100dvh-96px)] flex-col overflow-y-auto sm:absolute sm:inset-x-auto sm:top-[calc(100%+8px)] sm:right-0 sm:bottom-auto sm:max-h-none sm:w-[360px] sm:overflow-visible rounded-[12px] bg-[var(--surface)] shadow-[0_12px_32px_#00000024] ring-1 ring-[var(--line)]">
          <div className={SECTION}>
            <span className={TITLE}>DATE OF SERVICE</span>
            <div className="flex flex-wrap gap-[6px]">
              {DATE_PRESETS.map((p) => {
                const on = draft.date?.preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        date: on
                          ? null
                          : { preset: p.id, ...(p.id === "custom" ? (d.date ?? presetRange("this-month")) : presetRange(p.id)) },
                      }))
                    }
                    className={`rounded-[16px] px-[10px] py-[6px] text-[12px] font-semibold ${
                      on ? "bg-[var(--ink)] text-white" : "bg-[var(--surface)] text-[var(--ink)] ring-1 ring-[var(--line)] ring-inset hover:bg-[var(--hover)]"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            {draft.date && (
              <div className="flex items-center gap-[8px]">
                {(["from", "to"] as const).map((k, i) => (
                  <div key={k} className="contents">
                    {i === 1 && <span className="text-[12px] text-[var(--muted)]">to</span>}
                    <label className="flex flex-1 items-center gap-[6px] rounded-[8px] border border-[var(--field-border)] px-[10px] py-[8px]">
                      <Calendar className="size-[14px] shrink-0 text-[var(--muted)]" />
                      <input
                        type="date"
                        value={draft.date![k]}
                        onChange={(e) =>
                          e.target.value && setDraft((d) => ({ ...d, date: { ...d.date!, preset: "custom", [k]: e.target.value } }))
                        }
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--ink)] outline-none [&::-webkit-calendar-picker-indicator]:hidden"
                      />
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={SECTION}>
            <span className={TITLE}>SOURCE</span>
            {platforms.map((p) => {
              const on = draft.sources.includes(p.id);
              const toggle = () =>
                setDraft((d) => ({ ...d, sources: on ? d.sources.filter((s) => s !== p.id) : [...d.sources, p.id] }));
              return (
                <div key={p.id} className="flex cursor-pointer items-center gap-[10px]" onClick={toggle}>
                  <Checkbox checked={on} onChange={toggle} label={p.name} />
                  <PlatformDot id={p.id} />
                  <span className="text-[14px] text-[var(--ink)]">{p.name}</span>
                </div>
              );
            })}
          </div>

          <div className={SECTION}>
            <span className={TITLE}>SERVICE</span>
            <label className="relative flex items-center rounded-[8px] border border-[var(--field-border)]">
              <select
                value={draft.service}
                onChange={(e) => setDraft((d) => ({ ...d, service: e.target.value }))}
                className={`w-full appearance-none bg-transparent px-[12px] py-[9px] text-[13px] outline-none ${
                  draft.service ? "text-[var(--ink)]" : "text-[var(--muted)]"
                }`}
              >
                <option value="">All services</option>
                {services.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] size-[14px] text-[var(--muted)]" />
            </label>
          </div>

          <div className="flex items-center justify-between px-[18px] py-[12px]">
            <button
              type="button"
              onClick={() => setDraft(NO_FILTERS)}
              className="text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              Clear all
            </button>
            <Button
              className="px-[14px] py-[8px] text-[13px]"
              onClick={() => {
                onApply(draft);
                setOpen(false);
              }}
            >
              Show {count} booking{count === 1 ? "" : "s"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
