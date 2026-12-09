"use client";

import {
  ArrowLeftRight,
  Check,
  CloudCheck,
  Download,
  Ellipsis,
  Pencil,
  Percent,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { dateRange, fee, money } from "@/lib/format";
import { net, type Booking, type Platform } from "@/lib/seed";
import { useStore, platformName } from "@/lib/store";
import { Checkbox, Menu, MenuItem, PlatformDot, PlatformPill, useDismiss } from "@/components/ui";
import { FiltersPopover } from "./FiltersPopover";
import { NO_FILTERS, filterChips, type Filters } from "./filters";

const COLS = {
  select: "w-[36px] px-[8px]",
  date: "w-[170px] px-[8px]",
  client: "min-w-[140px] flex-1 px-[8px]",
  pet: "w-[150px] px-[8px]",
  platform: "w-[130px] px-[8px]",
  money: "w-[130px] px-[8px] justify-end",
  more: "w-[40px] px-[8px]",
};

type EditField = "client" | "pet" | "price";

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
  const { platforms, updateBooking, deleteBookings, addBookings, showToast } = useStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<{ id: string; field: EditField } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [autosaved, setAutosaved] = useState(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const visibleSelected = selected.filter((id) => rows.some((r) => r.id === id));
  const allOn = rows.length > 0 && visibleSelected.length === rows.length;
  const chips = filterChips(filters, platforms);

  const commit = (b: Booking, field: EditField, raw: string) => {
    setEditing(null);
    const value = raw.trim();
    if (!value) return;
    let patch: Partial<Booking>;
    if (field === "price") {
      const n = Number(value.replace(/[$,\s]/g, ""));
      if (!Number.isFinite(n) || n < 0 || n === b.price) return;
      patch = { price: n };
    } else {
      if (value === b[field]) return;
      patch = { [field]: value };
    }
    updateBooking(b.id, patch);
    setSaved(b.id);
    setAutosaved(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(null), 2500);
  };

  const remove = (ids: string[]) => {
    const removed = total.filter((b) => ids.includes(b.id));
    deleteBookings(ids);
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
              showToast({ message: `Moved ${visibleSelected.length} to ${p.name}` });
            }}
            onFee={(pctValue) => {
              visibleSelected.forEach((id) => updateBooking(id, { feePct: pctValue }));
              showToast({ message: `Fee set to ${pctValue}% on ${visibleSelected.length} bookings` });
            }}
            onExport={() => exportCsv(rows.filter((r) => visibleSelected.includes(r.id)), platforms)}
            onDelete={() => remove(visibleSelected)}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-[10px] rounded-t-[12px] border-b border-[var(--line)] px-[16px] py-[14px]">
            <label className="flex w-[280px] items-center gap-[8px] rounded-[8px] border border-[var(--field-border)] px-[12px] py-[8px] focus-within:border-[var(--accent)]">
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
            <div className="flex-1" />
            <FiltersPopover value={filters} onApply={setFilters} bookings={total} platforms={platforms} query={query} />
          </div>
        )}

        <div className="overflow-x-auto">
          <div className="min-w-[960px]">
            <div className="flex h-[40px] items-center border-b border-[var(--line)] bg-[var(--table-head)] px-[16px] text-[12px] font-semibold text-[var(--muted)]">
              <div className={`flex items-center ${COLS.select}`}>
                <Checkbox
                  checked={allOn}
                  indeterminate={!allOn && visibleSelected.length > 0}
                  onChange={() => setSelected(allOn || visibleSelected.length ? [] : rows.map((r) => r.id))}
                  label="Select all bookings"
                />
              </div>
              <div className={COLS.date}>Date of service</div>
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
                  className={`group relative flex h-[52px] items-center border-b border-[var(--line)] px-[16px] text-[14px] text-[var(--ink)] last:border-b-0 ${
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
                  <div className={COLS.date}>{dateRange(b.start, b.end)}</div>
                  <EditableCell
                    className={`${COLS.client} font-semibold`}
                    value={b.client}
                    editing={isEditing && editing?.field === "client"}
                    onStart={() => setEditing({ id: b.id, field: "client" })}
                    onCommit={(v) => commit(b, "client", v)}
                    onCancel={() => setEditing(null)}
                    label="client"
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
                  <div className={COLS.platform}>
                    <PlatformPill id={b.platform} name={platformName(platforms, b.platform)} />
                  </div>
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
                  <div className={`flex text-[var(--muted)] ${COLS.money}`}>{fee(feeAmount)}</div>
                  <div className={`flex items-center gap-[6px] font-semibold ${COLS.money} ${saved === b.id ? "text-[var(--accent)]" : ""}`}>
                    {saved === b.id && (
                      <span className="flex items-center gap-[4px] text-[12px]">
                        <Check className="size-[13px]" strokeWidth={2.5} />
                        Saved
                      </span>
                    )}
                    {money(net(b))}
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
              if (e.key === "Enter") e.currentTarget.blur();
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
          Enter or click away to save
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
                <PlatformDot id={p.id} />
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

