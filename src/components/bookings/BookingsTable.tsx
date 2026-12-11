"use client";

import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  CloudCheck,
  Download,
  Ellipsis,
  Pencil,
  Percent,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import posthog from "posthog-js";
import { TIMES, dateRange, fee, money } from "@/lib/format";
import { net, type Booking, type Platform } from "@/lib/seed";
import { useStore, platformName } from "@/lib/store";
import { Checkbox, Menu, MenuItem, PlatformPill, Switch, useDismiss } from "@/components/ui";
import { FiltersPopover } from "./FiltersPopover";
import { NO_FILTERS, filterChips, type Filters } from "./filters";

const COLS = {
  select: "w-[36px] shrink-0 px-[8px]",
  date: "w-[170px] shrink-0 px-[8px]",
  client: "min-w-[140px] flex-1 px-[8px]",
  pet: "w-[150px] shrink-0 px-[8px]",
  platform: "w-[130px] shrink-0 px-[8px]",
  money: "w-[130px] shrink-0 px-[8px] justify-end",
  more: "w-[40px] shrink-0 px-[8px]",
};

type EditField = "pet" | "price" | "fee" | "net";

export function BookingsTable({
  rows,
  total,
  query,
  setQuery,
  filters,
  setFilters,
  onEdit,
}: {
  rows: Booking[];
  total: Booking[];
  query: string;
  setQuery: (q: string) => void;
  filters: Filters;
  setFilters: (f: Filters) => void;
  onEdit: (b: Booking) => void;
}) {
  const router = useRouter();
  const { platforms, updateBooking, deleteBookings, addBookings, showToast, addClient, requestClient } = useStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<{ id: string; field: EditField } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [autosaved, setAutosaved] = useState(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const visibleSelected = selected.filter((id) => rows.some((r) => r.id === id));
  const allOn = rows.length > 0 && visibleSelected.length === rows.length;
  const chips = filterChips(filters, platforms);

  const save = (b: Booking, patch: Partial<Booking>) => {
    updateBooking(b.id, patch);
    posthog.capture("booking_edited_inline", { fields: Object.keys(patch) });
    setSaved(b.id);
    setAutosaved(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(null), 2500);
  };

  const commit = (b: Booking, field: EditField, raw: string) => {
    setEditing(null);
    const value = raw.trim();
    if (!value) return;
    if (field === "pet") {
      if (value !== b[field]) save(b, { [field]: value });
      return;
    }
    const n = Number(value.replace(/[$,%\s−-]/g, ""));
    if (!Number.isFinite(n) || n < 0) return;
    if (field === "price" && n !== b.price) save(b, { price: n });
    if (field === "fee") {
      // "20%" sets the percent; a plain number is the fee amount in dollars.
      const feePct = value.includes("%") ? n : b.price > 0 ? (n / b.price) * 100 : b.feePct;
      if (feePct <= 100 && feePct !== b.feePct) save(b, { feePct: Math.round(feePct * 100) / 100 });
    }
    if (field === "net" && b.feePct < 100 && n !== net(b)) save(b, { price: Math.round((n / (1 - b.feePct / 100)) * 100) / 100 });
  };

  const remove = (ids: string[]) => {
    const removed = total.filter((b) => ids.includes(b.id));
    deleteBookings(ids);
    posthog.capture("bookings_deleted", { booking_count: removed.length });
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    showToast({
      message: `Deleted ${removed.length} booking${removed.length === 1 ? "" : "s"}`,
      action: { label: "Undo", onClick: () => addBookings(removed) },
    });
  };

  return (
    <div className="flex flex-col">
      <section className="flex flex-col rounded-[12px] border border-[var(--line)] bg-[var(--surface)]">
        {visibleSelected.length > 0 ? (
          <BulkToolbar
            count={visibleSelected.length}
            total={rows.length}
            platforms={platforms}
            onSelectAll={() => setSelected(rows.map((r) => r.id))}
            onClear={() => setSelected([])}
            onPlatform={(p) => {
              visibleSelected.forEach((id) => updateBooking(id, { platform: p.id, feePct: p.fee }));
              posthog.capture("bookings_bulk_updated", { change: "platform", booking_count: visibleSelected.length });
              showToast({ message: `Moved ${visibleSelected.length} to ${p.name}` });
            }}
            onFee={(pctValue) => {
              visibleSelected.forEach((id) => updateBooking(id, { feePct: pctValue }));
              posthog.capture("bookings_bulk_updated", { change: "fee", booking_count: visibleSelected.length });
              showToast({ message: `Fee set to ${pctValue}% on ${visibleSelected.length} bookings` });
            }}
            onExport={() => {
              posthog.capture("bookings_exported_csv", { booking_count: visibleSelected.length });
              exportCsv(rows.filter((r) => visibleSelected.includes(r.id)), platforms);
            }}
            onDelete={() => remove(visibleSelected)}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-[10px] rounded-t-[12px] border-b border-[var(--line)] px-[16px] py-[14px]">
            <label className="flex min-w-0 flex-1 items-center gap-[8px] rounded-[8px] border border-[var(--field-border)] sm:w-[280px] sm:flex-none px-[12px] py-[8px] focus-within:border-[var(--accent)]">
              <Search className="size-[15px] shrink-0 text-[var(--muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search client or pet"
                aria-label="Search client or pet"
                className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
              />
            </label>
            {chips.map((c) => (
              <span key={c.key} className="flex items-center gap-[6px] rounded-[16px] bg-[var(--accent-soft)] py-[6px] pr-[8px] pl-[10px] text-[12px] font-semibold text-[var(--accent)]">
                {c.label}
                <button
                  type="button"
                  aria-label={`Remove ${c.label}`}
                  onClick={() => setFilters({ ...filters, [c.key]: NO_FILTERS[c.key] })}
                >
                  <X className="size-[13px]" />
                </button>
              </span>
            ))}
            {chips.length > 0 && (
              <button
                type="button"
                onClick={() => setFilters(NO_FILTERS)}
                className="text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
              >
                Clear all
              </button>
            )}
            <div className="hidden flex-1 sm:block" />
            <FiltersPopover value={filters} onApply={setFilters} bookings={total} platforms={platforms} query={query} />
          </div>
        )}

        <ul className="flex flex-col lg:hidden">
          {rows.length === 0 && (
            <li className="px-[20px] py-[32px] text-center text-[14px] text-[var(--muted)]">No bookings match. Try clearing the search or filters.</li>
          )}
          {rows.map((b) => {
            const isSel = selected.includes(b.id);
            const feeAmount = (b.price * b.feePct) / 100;
            return (
              <li
                key={b.id}
                className={`flex gap-[12px] border-b border-[var(--line)] px-[16px] py-[14px] last:border-b-0 ${
                  isSel || saved === b.id ? "bg-[var(--selected)]" : ""
                }`}
              >
                <div className="pt-[2px]">
                  <Checkbox
                    checked={isSel}
                    onChange={(on) => setSelected((s) => (on ? [...s, b.id] : s.filter((id) => id !== b.id)))}
                    label={`Select ${b.client} ${dateRange(b.start, b.end)}`}
                  />
                </div>
                <button type="button" onClick={() => onEdit(b)} className="flex min-w-0 flex-1 flex-col gap-[8px] text-left">
                  <span className="flex items-start justify-between gap-[8px]">
                    <span className="flex min-w-0 flex-col gap-[2px]">
                      <span className="truncate text-[15px] font-semibold text-[var(--ink)]">{b.client}</span>
                      <span className="truncate text-[13px] text-[var(--muted)]">
                        {b.pet} · {b.service}
                      </span>
                    </span>
                    <PlatformPill id={b.platform} name={platformName(platforms, b.platform)} />
                  </span>
                  <span className="flex items-end justify-between gap-[8px]">
                    <span className="flex flex-col text-[13px] text-[var(--ink)]">
                      {dateRange(b.start, b.end)}
                      {b.startTime && (
                        <span className="text-[12px] text-[var(--muted)]">
                          {b.startTime}
                          {b.endTime && ` – ${b.endTime}`}
                        </span>
                      )}
                    </span>
                    <span className="flex flex-col items-end">
                      <span className="text-[16px] font-bold text-[var(--ink)]">{money(net(b))}</span>
                      <span className="text-[12px] text-[var(--muted)]">
                        {money(b.price)} · {fee(feeAmount)} fee
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="hidden overflow-x-auto lg:block">
          <div className="min-w-[1090px]">
            <div className="flex h-[40px] items-center border-b border-[var(--line)] bg-[var(--table-head)] px-[16px] text-[12px] font-semibold text-[var(--muted)]">
              <div className={`flex items-center ${COLS.select}`}>
                <Checkbox
                  checked={allOn}
                  indeterminate={!allOn && visibleSelected.length > 0}
                  onChange={() => setSelected(allOn || visibleSelected.length ? [] : rows.map((r) => r.id))}
                  label="Select all bookings"
                />
              </div>
              <div className={COLS.date}>Date / Time</div>
              <div className={COLS.client}>Client</div>
              <div className={COLS.pet}>Pet</div>
              <div className={COLS.platform}>Platform</div>
              <div className={`flex ${COLS.money}`}>Service price</div>
              <div className={`flex ${COLS.money}`}>Platform fee</div>
              <div className={`flex ${COLS.money}`}>Net profit</div>
              <div className={COLS.more} />
            </div>

            {rows.length === 0 && (
              <div className="px-[24px] py-[40px] text-center text-[14px] text-[var(--muted)]">
                No bookings match. Try clearing the search or filters.
              </div>
            )}

            {rows.map((b) => {
              const isSel = selected.includes(b.id);
              const isEditing = editing?.id === b.id;
              const feeAmount = (b.price * b.feePct) / 100;
              return (
                <div
                  key={b.id}
                  className={`group relative flex min-h-[52px] items-center border-b border-[var(--line)] px-[16px] text-[14px] text-[var(--ink)] last:border-b-0 ${
                    isSel || saved === b.id ? "bg-[var(--selected)]" : isEditing ? "bg-[var(--hover)]" : "hover:bg-[var(--hover)]"
                  }`}
                >
                  <div className={`flex items-center ${COLS.select}`}>
                    <Checkbox
                      checked={isSel}
                      onChange={(on) => setSelected((s) => (on ? [...s, b.id] : s.filter((id) => id !== b.id)))}
                      label={`Select ${b.client} ${dateRange(b.start, b.end)}`}
                    />
                  </div>
                  <DateCell booking={b} className={COLS.date} onSave={(patch) => save(b, patch)} />
                  <ClientCell
                    booking={b}
                    className={COLS.client}
                    onPick={(clientId) => clientId !== b.clientId && save(b, { clientId })}
                    onCreate={(name) => {
                      const c = addClient({ name, pets: [], platforms: [b.platform], since: "Dec 2026" });
                      save(b, { clientId: c.id });
                      showToast({
                        message: `${name} added as a new client`,
                        action: {
                          label: "Add details",
                          onClick: () => {
                            requestClient(c.id);
                            router.push("/clients");
                          },
                        },
                      });
                    }}
                  />
                  <EditableCell
                    className={COLS.pet}
                    value={b.pet}
                    editing={isEditing && editing?.field === "pet"}
                    onStart={() => setEditing({ id: b.id, field: "pet" })}
                    onCommit={(v) => commit(b, "pet", v)}
                    onCancel={() => setEditing(null)}
                    label="pet"
                  />
                  <PlatformCell
                    booking={b}
                    platforms={platforms}
                    className={COLS.platform}
                    onSave={(p) => p.id !== b.platform && save(b, { platform: p.id, feePct: p.fee })}
                  />
                  <EditableCell
                    className={`${COLS.money} text-right`}
                    value={money(b.price)}
                    editValue={String(b.price)}
                    editing={isEditing && editing?.field === "price"}
                    onStart={() => setEditing({ id: b.id, field: "price" })}
                    onCommit={(v) => commit(b, "price", v)}
                    onCancel={() => setEditing(null)}
                    label="service price"
                    numeric
                  />
                  <EditableCell
                    className={`${COLS.money} text-right text-[var(--muted)]`}
                    value={fee(feeAmount)}
                    editValue={feeAmount.toFixed(2)}
                    editing={isEditing && editing?.field === "fee"}
                    onStart={() => setEditing({ id: b.id, field: "fee" })}
                    onCommit={(v) => commit(b, "fee", v)}
                    onCancel={() => setEditing(null)}
                    label="platform fee"
                    hint={`${b.feePct}% · type 15% to set a percent`}
                    numeric
                  />
                  <div className={`relative flex items-center ${COLS.money} ${saved === b.id ? "text-[var(--accent)]" : ""}`}>
                    {saved === b.id && !(isEditing && editing?.field === "net") && (
                      <span className="flex shrink-0 items-center gap-[4px] text-[12px] font-semibold">
                        <Check className="size-[13px]" strokeWidth={2.5} />
                        Saved
                      </span>
                    )}
                    <EditableCell
                      className="flex-1 justify-end text-right font-semibold"
                      value={money(net(b))}
                      editValue={net(b).toFixed(2)}
                      editing={isEditing && editing?.field === "net"}
                      onStart={() => setEditing({ id: b.id, field: "net" })}
                      onCommit={(v) => commit(b, "net", v)}
                      onCancel={() => setEditing(null)}
                      label="net profit"
                      hint="Changes the service price"
                      numeric
                    />
                  </div>
                  <div className={COLS.more}>
                    <RowMenu onEdit={() => onEdit(b)} onDelete={() => remove([b.id])} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {autosaved && (
        <div className="flex items-center justify-end gap-[6px] pt-[12px] text-[12px] text-[var(--muted)]">
          <CloudCheck className="size-[14px]" />
          All changes saved
        </div>
      )}
    </div>
  );
}

function EditableCell({
  value,
  editValue,
  editing,
  onStart,
  onCommit,
  onCancel,
  className,
  label,
  numeric,
  hint,
}: {
  value: string;
  editValue?: string;
  editing: boolean;
  onStart: () => void;
  onCommit: (v: string) => void;
  onCancel: () => void;
  className: string;
  label: string;
  numeric?: boolean;
  hint?: string;
}) {
  const [draft, setDraft] = useState(editValue ?? value);
  const cancelled = useRef(false);

  if (editing) {
    return (
      <div className={`relative flex items-center ${className}`}>
        <span
          className={`flex w-full items-center gap-[1px] rounded-[6px] border border-[var(--accent)] bg-[var(--surface)] px-[8px] py-[6px] shadow-[0_0_0_3px_#1E6B4733] ${
            numeric ? "justify-end" : ""
          }`}
        >
          {numeric && <span>$</span>}
          <input
            autoFocus
            aria-label={`Edit ${label}`}
            value={draft}
            inputMode={numeric ? "decimal" : undefined}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={(e) => {
              cancelled.current = false;
              e.target.select();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                cancelled.current = true;
                onCommit(draft);
              }
              if (e.key === "Escape") {
                e.preventDefault();
                cancelled.current = true;
                onCancel();
              }
            }}
            onBlur={() => !cancelled.current && onCommit(draft)}
            className={`w-full min-w-0 bg-transparent font-normal outline-none ${numeric ? "text-right" : ""}`}
          />
        </span>
        <div className="absolute top-[calc(100%+4px)] right-[8px] z-20 flex gap-[10px] rounded-[6px] bg-[var(--ink)] px-[9px] py-[5px] text-[12px] whitespace-nowrap text-white">
          {hint ?? "Enter or click away to save"}
          <span className="text-[var(--popover-muted)]">Esc to cancel</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => {
          setDraft(editValue ?? value);
          onStart();
        }}
        aria-label={`Edit ${label}: ${value}`}
        className={`-mx-[8px] flex min-w-0 items-center gap-[6px] rounded-[6px] px-[8px] py-[6px] hover:bg-[var(--hover)] group-hover:bg-[var(--hover)] ${
          numeric ? "ml-auto" : "max-w-full"
        }`}
      >
        <span className="truncate">{value}</span>
        <Pencil className="size-[13px] shrink-0 text-[var(--muted)] opacity-0 group-hover:opacity-100" />
      </button>
    </div>
  );
}

function DateCell({
  booking: b,
  className,
  onSave,
}: {
  booking: Booking;
  className: string;
  onSave: (patch: Partial<Booking>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(b.start);
  const [end, setEnd] = useState(b.end ?? b.start);
  const [timesOn, setTimesOn] = useState(Boolean(b.startTime));
  const [startTime, setStartTime] = useState(b.startTime ?? "9:00 AM");
  const [endTime, setEndTime] = useState(b.endTime ?? "6:00 PM");
  const ref = useRef<HTMLDivElement>(null);

  const reset = () => {
    setStart(b.start);
    setEnd(b.end ?? b.start);
    setTimesOn(Boolean(b.startTime));
    setStartTime(b.startTime ?? "9:00 AM");
    setEndTime(b.endTime ?? "6:00 PM");
  };
  const commit = () => {
    setOpen(false);
    const patch: Partial<Booking> = {
      start,
      end: end > start ? end : undefined,
      startTime: timesOn ? startTime : undefined,
      endTime: timesOn ? endTime : undefined,
    };
    if (patch.start !== b.start || patch.end !== b.end || patch.startTime !== b.startTime || patch.endTime !== b.endTime) onSave(patch);
  };
  useDismiss(ref, commit, open);

  const input = "w-full rounded-[7px] border border-[var(--field-border)] bg-[var(--surface)] px-[8px] py-[6px] text-[13px] outline-none focus:border-[var(--accent)]";
  const times = b.startTime ? `${b.startTime}${b.endTime ? ` – ${b.endTime}` : ""}` : "";

  return (
    <div ref={ref} className={`relative flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => {
          if (open) return commit();
          reset();
          setOpen(true);
        }}
        aria-label={`Edit date and time: ${dateRange(b.start, b.end)}`}
        aria-expanded={open}
        className={`-mx-[8px] flex min-w-0 max-w-full items-center gap-[6px] rounded-[6px] px-[8px] py-[6px] text-left group-hover:bg-[var(--hover)] ${
          open ? "bg-[var(--surface)] ring-1 ring-[var(--accent)]" : "hover:bg-[var(--hover)]"
        }`}
      >
        <span className="flex min-w-0 flex-col">
          <span className="truncate">{dateRange(b.start, b.end)}</span>
          {times && <span className="truncate text-[12px] text-[var(--muted)]">{times}</span>}
        </span>
        <Pencil className="size-[13px] shrink-0 text-[var(--muted)] opacity-0 group-hover:opacity-100" />
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commit();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
            }
          }}
          className="absolute top-[calc(100%+4px)] left-0 z-30 flex w-[300px] flex-col gap-[10px] rounded-[10px] bg-[var(--surface)] p-[12px] text-[13px] shadow-[0_10px_28px_#0000001F] ring-1 ring-[var(--line)]"
        >
          <div className="flex gap-[8px]">
            <label className="flex flex-1 flex-col gap-[4px]">
              <span className="text-[12px] font-semibold text-[var(--muted)]">Start</span>
              <input
                type="date"
                autoFocus
                value={start}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setStart(e.target.value);
                  if (end < e.target.value) setEnd(e.target.value);
                }}
                className={input}
              />
            </label>
            <label className="flex flex-1 flex-col gap-[4px]">
              <span className="text-[12px] font-semibold text-[var(--muted)]">End</span>
              <input type="date" value={end} min={start} onChange={(e) => e.target.value && setEnd(e.target.value)} className={input} />
            </label>
          </div>
          <Switch checked={timesOn} onChange={setTimesOn} label="Times" />
          {timesOn && (
            <div className="flex gap-[8px]">
              {(
                [
                  ["Start time", startTime, setStartTime],
                  ["End time", endTime, setEndTime],
                ] as const
              ).map(([label, value, set]) => (
                <label key={label} className="flex flex-1 flex-col gap-[4px]">
                  <span className="text-[12px] font-semibold text-[var(--muted)]">{label}</span>
                  <select value={value} onChange={(e) => set(e.target.value)} className={input}>
                    {TIMES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[var(--muted)]">Esc to cancel</span>
            <button type="submit" className="rounded-[7px] bg-[var(--ink)] px-[12px] py-[6px] text-[13px] font-semibold text-white">
              Save
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function PlatformCell({
  booking: b,
  platforms,
  className,
  onSave,
}: {
  booking: Booking;
  platforms: Platform[];
  className: string;
  onSave: (p: Platform) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);
  return (
    <div ref={ref} className={`relative flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Edit platform: ${platformName(platforms, b.platform)}`}
        aria-expanded={open}
        className="-mx-[4px] flex items-center gap-[4px] rounded-[20px] px-[4px] py-[4px] hover:bg-[var(--hover)]"
      >
        <PlatformPill id={b.platform} name={platformName(platforms, b.platform)} />
        <ChevronDown className="size-[13px] text-[var(--muted)] opacity-0 group-hover:opacity-100" />
      </button>
      {open && (
        <Menu className="top-[calc(100%+4px)] left-0 w-[220px]">
          {platforms.map((p) => (
            <MenuItem
              key={p.id}
              active={p.id === b.platform}
              onClick={() => {
                setOpen(false);
                onSave(p);
              }}
            >
              {p.name}
              <span className="ml-auto text-[12px] font-normal text-[var(--muted)]">{p.fee ? `${p.fee}% fee` : "No fee"}</span>
            </MenuItem>
          ))}
        </Menu>
      )}
    </div>
  );
}

/** Client column: pick an existing client, or create a new client record from the typed name. */
function ClientCell({
  booking: b,
  className,
  onPick,
  onCreate,
}: {
  booking: Booking;
  className: string;
  onPick: (clientId: string) => void;
  onCreate: (name: string) => void;
}) {
  const { clients } = useStore();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);

  const q = query.trim().toLowerCase();
  const matches = (q ? clients.filter((c) => c.name.toLowerCase().includes(q)) : clients).slice(0, 6);
  const exact = clients.some((c) => c.name.toLowerCase() === q);
  const pick = (id: string) => {
    setOpen(false);
    onPick(id);
  };
  const create = () => {
    setOpen(false);
    onCreate(query.trim());
  };

  return (
    <div ref={ref} className={`relative flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => {
          setQuery(b.client);
          setOpen((o) => !o);
        }}
        aria-label={`Change client: ${b.client}`}
        aria-expanded={open}
        className={`-mx-[8px] flex min-w-0 max-w-full items-center gap-[6px] rounded-[6px] px-[8px] py-[6px] font-semibold group-hover:bg-[var(--hover)] ${
          open ? "bg-[var(--surface)] ring-1 ring-[var(--accent)]" : "hover:bg-[var(--hover)]"
        }`}
      >
        <span className="truncate">{b.client}</span>
        <Pencil className="size-[13px] shrink-0 text-[var(--muted)] opacity-0 group-hover:opacity-100" />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+4px)] left-0 z-30 flex w-[280px] flex-col rounded-[10px] bg-[var(--surface)] p-[6px] shadow-[0_10px_28px_#0000001F] ring-1 ring-[var(--line)]">
          <label className="flex items-center gap-[8px] rounded-[7px] border border-[var(--accent)] px-[10px] py-[7px]">
            <Search className="size-[14px] text-[var(--muted)]" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  setOpen(false);
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  const first = clients.find((c) => c.name.toLowerCase() === q) ?? matches[0];
                  if (first && (exact || !q)) pick(first.id);
                  else if (q) create();
                }
              }}
              aria-label="Search clients"
              placeholder="Search or add client"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-normal outline-none placeholder:text-[var(--muted)]"
            />
          </label>
          <div className="flex max-h-[240px] flex-col overflow-y-auto pt-[4px]">
            {matches.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => pick(c.id)}
                className={`flex items-center justify-between gap-[8px] rounded-[7px] px-[10px] py-[8px] text-left text-[14px] text-[var(--ink)] hover:bg-[var(--hover)] ${
                  c.id === b.clientId ? "font-semibold" : "font-normal"
                }`}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{c.name}</span>
                  {c.pets[0] && <span className="truncate text-[12px] text-[var(--muted)]">{c.pets.map((p) => p.name).join(", ")}</span>}
                </span>
                {c.id === b.clientId && <Check className="size-[15px] shrink-0 text-[var(--accent)]" />}
              </button>
            ))}
          </div>
          {q && !exact && (
            <button
              type="button"
              onClick={create}
              className="mt-[4px] flex items-center gap-[8px] rounded-[7px] border-t border-[var(--line)] px-[10px] pt-[10px] pb-[8px] text-left text-[14px] font-semibold text-[var(--accent)] hover:bg-[var(--hover)]"
            >
              <UserPlus className="size-[15px] shrink-0" />
              <span className="truncate">Add “{query.trim()}” as a new client</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function RowMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="More actions"
        onClick={() => setOpen((o) => !o)}
        className="rounded-[6px] p-[2px] text-[var(--muted)] hover:bg-[var(--line)]"
      >
        <Ellipsis className="size-[16px]" />
      </button>
      {open && (
        <Menu className="top-[calc(100%+4px)] right-0 w-[180px]">
          <MenuItem
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <Pencil className="size-[15px] text-[var(--muted)]" />
            Edit booking
          </MenuItem>
          <MenuItem
            className="text-[var(--danger)]"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <Trash2 className="size-[15px]" />
            Delete
          </MenuItem>
        </Menu>
      )}
    </div>
  );
}

function BulkToolbar({
  count,
  total,
  platforms,
  onSelectAll,
  onClear,
  onPlatform,
  onFee,
  onExport,
  onDelete,
}: {
  count: number;
  total: number;
  platforms: Platform[];
  onSelectAll: () => void;
  onClear: () => void;
  onPlatform: (p: Platform) => void;
  onFee: (pct: number) => void;
  onExport: () => void;
  onDelete: () => void;
}) {
  const [menu, setMenu] = useState<"platform" | "fee" | null>(null);
  const [feeDraft, setFeeDraft] = useState("20");
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setMenu(null), menu !== null);

  const action = "flex items-center gap-[6px] rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[12px] py-[7px] text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--hover)]";

  return (
    <div ref={ref} className="flex flex-wrap items-center gap-[8px] rounded-t-[12px] border-b border-[var(--line)] bg-[var(--selected)] px-[16px] py-[14px]">
      <div className="flex items-center gap-[10px] pr-[8px]">
        <span className="text-[14px] font-bold text-[var(--ink)]">{count} selected</span>
        {count < total && (
          <button type="button" onClick={onSelectAll} className="text-[13px] font-semibold text-[var(--accent)] hover:underline">
            Select all {total}
          </button>
        )}
      </div>
      <div className="h-[20px] w-px bg-[var(--field-border)]" />

      <div className="relative">
        <button type="button" className={action} onClick={() => setMenu(menu === "platform" ? null : "platform")}>
          <ArrowLeftRight className="size-[14px]" />
          Change platform
        </button>
        {menu === "platform" && (
          <Menu className="top-[calc(100%+6px)] left-0 w-[220px]">
            {platforms.map((p) => (
              <MenuItem
                key={p.id}
                onClick={() => {
                  setMenu(null);
                  onPlatform(p);
                }}
              >
                {p.name}
                <span className="ml-auto text-[12px] font-normal text-[var(--muted)]">{p.fee ? `${p.fee}% fee` : "No fee"}</span>
              </MenuItem>
            ))}
          </Menu>
        )}
      </div>

      <div className="relative">
        <button type="button" className={action} onClick={() => setMenu(menu === "fee" ? null : "fee")}>
          <Percent className="size-[14px]" />
          Update fee
        </button>
        {menu === "fee" && (
          <Menu className="top-[calc(100%+6px)] left-0 w-[240px] gap-[8px] p-[12px]">
            <span className="text-[12px] font-semibold text-[var(--muted)]">Platform fee for {count} bookings</span>
            <form
              className="flex items-center gap-[8px]"
              onSubmit={(e) => {
                e.preventDefault();
                const n = Number(feeDraft);
                if (!Number.isFinite(n) || n < 0 || n > 100) return;
                setMenu(null);
                onFee(n);
              }}
            >
              <label className="flex flex-1 items-center rounded-[7px] border border-[var(--field-border)] px-[10px] py-[7px] text-[14px] focus-within:border-[var(--accent)]">
                <input
                  autoFocus
                  value={feeDraft}
                  onChange={(e) => setFeeDraft(e.target.value)}
                  inputMode="decimal"
                  aria-label="Fee percent"
                  className="w-full bg-transparent outline-none"
                />
                <span className="text-[var(--muted)]">%</span>
              </label>
              <button type="submit" className="rounded-[7px] bg-[var(--ink)] px-[12px] py-[8px] text-[13px] font-semibold text-white">
                Apply
              </button>
            </form>
          </Menu>
        )}
      </div>

      <button type="button" className={action} onClick={onExport}>
        <Download className="size-[14px]" />
        Export
      </button>
      <div className="flex-1" />
      <button type="button" className={action.replace("text-[var(--ink)]", "text-[var(--danger)]")} onClick={onDelete}>
        <Trash2 className="size-[14px]" />
        Delete
      </button>
      <button
        type="button"
        onClick={onClear}
        className="flex items-center gap-[6px] rounded-[8px] px-[8px] py-[7px] text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
      >
        <X className="size-[14px]" />
        Clear
      </button>
    </div>
  );
}

function exportCsv(rows: Booking[], platforms: Platform[]) {
  const header = ["Date of service", "End date", "Client", "Pet", "Platform", "Service", "Service price", "Platform fee", "Net profit"];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = rows.map((b) =>
    [b.start, b.end ?? "", b.client, b.pet, platformName(platforms, b.platform), b.service, b.price.toFixed(2), ((b.price * b.feePct) / 100).toFixed(2), net(b).toFixed(2)]
      .map(esc)
      .join(","),
  );
  const blob = new Blob([[header.map(esc).join(","), ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "frankie-bookings.csv";
  a.click();
  URL.revokeObjectURL(url);
}

