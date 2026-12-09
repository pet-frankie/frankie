import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

export function DateFilter() {
  return (
    <div className="flex items-center overflow-hidden rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)]">
      <button
        type="button"
        aria-label="Previous year"
        className="flex items-center justify-center px-[10px] py-[9px] text-[var(--ink)] hover:bg-[var(--bg)]"
      >
        <ChevronLeft className="size-[16px]" />
      </button>
      <div className="h-[20px] w-px bg-[var(--line)]" />
      <button
        type="button"
        className="flex items-center gap-[8px] px-[12px] py-[8px] text-[13px] hover:bg-[var(--bg)]"
      >
        <Calendar className="size-[15px] text-[var(--muted)]" />
        <span className="text-[var(--muted)]">This year</span>
        <span className="font-bold text-[var(--ink)]">2026</span>
        <ChevronDown className="size-[14px] text-[var(--muted)]" />
      </button>
      <div className="h-[20px] w-px bg-[var(--line)]" />
      <button
        type="button"
        aria-label="Next year"
        disabled
        className="flex items-center justify-center px-[10px] py-[9px] text-[var(--disabled)]"
      >
        <ChevronRight className="size-[16px]" />
      </button>
    </div>
  );
}
