import { TODAY, parseDate, shortDate, toIso } from "@/lib/format";
import type { Booking, Platform } from "@/lib/seed";

export type DatePreset = "this-month" | "last-month" | "this-year" | "custom";

export type Filters = {
  date: { preset: DatePreset; from: string; to: string } | null;
  sources: string[];
  service: string;
};

export const NO_FILTERS: Filters = { date: null, sources: [], service: "" };

export const DATE_PRESETS: { id: DatePreset; label: string }[] = [
  { id: "this-month", label: "This month" },
  { id: "last-month", label: "Last month" },
  { id: "this-year", label: "This year" },
  { id: "custom", label: "Custom" },
];

export function presetRange(preset: Exclude<DatePreset, "custom">) {
  const { y, m } = parseDate(TODAY);
  if (preset === "this-year") return { from: toIso(y, 0, 1), to: toIso(y, 11, 31) };
  const mm = preset === "this-month" ? m : m - 1;
  return { from: toIso(y, mm, 1), to: toIso(y, mm + 1, 0) };
}

export function applyFilters(bookings: Booking[], f: Filters, query: string) {
  const q = query.trim().toLowerCase();
  return bookings.filter((b) => {
    if (q && !`${b.client} ${b.pet}`.toLowerCase().includes(q)) return false;
    if (f.date && ((b.end ?? b.start) < f.date.from || b.start > f.date.to)) return false;
    if (f.sources.length && !f.sources.includes(b.platform)) return false;
    if (f.service && b.service !== f.service) return false;
    return true;
  });
}

export function filterChips(f: Filters, platforms: Platform[]) {
  const chips: { key: keyof Filters; label: string }[] = [];
  if (f.date) chips.push({ key: "date", label: `Date: ${shortDate(f.date.from)} – ${shortDate(f.date.to)}` });
  if (f.sources.length)
    chips.push({
      key: "sources",
      label: `Source: ${f.sources.map((id) => platforms.find((p) => p.id === id)?.name ?? id).join(", ")}`,
    });
  if (f.service) chips.push({ key: "service", label: `Service: ${f.service}` });
  return chips;
}
