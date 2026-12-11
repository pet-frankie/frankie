"use client";

import { Check, ChevronDown, ChevronUp, Copy, Plus, Store, Tags, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import posthog from "posthog-js";
import { money } from "@/lib/format";
import { useStore } from "@/lib/store";
import { PRESET_SERVICES, STANDARD_FEES, UNITS, type Platform, type Unit } from "@/lib/seed";
import { Button, Checkbox, FIELD, FieldLabel, Rail, useDismiss } from "@/components/ui";

const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "item";
const SMALL_INPUT =
  "flex items-center gap-[4px] rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[12px] py-[8px] text-[14px] focus-within:border-[var(--accent)]";

export function RatesRail({ onClose, onAddBooking }: { onClose: () => void; onAddBooking: () => void }) {
  const { platforms, setPlatforms, showToast } = useStore();
  const [draft, setDraft] = useState<Platform[]>(() => structuredClone(platforms));
  const [selectedId, setSelectedId] = useState(platforms[0]?.id ?? "");
  const platform = draft.find((p) => p.id === selectedId) ?? draft[0];

  const update = (id: string, f: (p: Platform) => Platform) => setDraft((d) => d.map((p) => (p.id === id ? f(p) : p)));

  const addPlatform = (name: string, fee: number) => {
    let id = slug(name);
    if (draft.some((p) => p.id === id)) id = `${id}-${draft.length}`;
    setDraft((d) => [...d, { id, name: name.trim(), fee, services: [] }]);
    setSelectedId(id);
  };

  const save = () => {
    setPlatforms(draft);
    posthog.capture("service_rates_saved", {
      platform_count: draft.length,
      service_count: draft.reduce((n, p) => n + p.services.length, 0),
    });
    onClose();
    showToast({
      message: "Rates saved · new bookings will fill in automatically",
      action: { label: "Add booking", onClick: onAddBooking },
    });
  };

  return (
    <Rail
      title="Service rates"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" className="px-[16px] py-[10px]" onClick={onClose}>
            Cancel
          </Button>
          <Button className="px-[18px] py-[10px]" onClick={save} disabled={draft.length === 0}>
            Save
          </Button>
        </>
      }
    >
      {draft.length === 0 || !platform ? (
        <FirstSource onAdd={addPlatform} />
      ) : (
        <div className="flex flex-col gap-[22px] p-[24px]">
          <p className="text-[14px] leading-[21px] text-[var(--muted)]">
            Save what you charge on each platform. When you add a booking, Frankie fills in the price, fee and net profit for you.
          </p>

          <PlatformPicker platforms={draft} selected={platform} onSelect={setSelectedId} onAdd={addPlatform} />

          <div className="flex items-center gap-[12px] rounded-[10px] border border-[var(--line)] px-[16px] py-[14px]">
            <div className="flex flex-1 flex-col gap-[2px]">
              <span className="text-[14px] font-semibold text-[var(--ink)]">{platform.name} service fee</span>
              <span className="text-[12px] text-[var(--muted)]">Taken out of each booking before payout</span>
            </div>
            <label className={`${SMALL_INPUT} w-[96px] justify-between font-semibold`}>
              <input
                inputMode="decimal"
                aria-label={`${platform.name} service fee`}
                value={platform.fee}
                onChange={(e) => {
                  const n = Number(e.target.value.replace(/[^0-9.]/g, ""));
                  if (Number.isFinite(n) && n <= 100) update(platform.id, (p) => ({ ...p, fee: n }));
                }}
                className="w-full min-w-0 bg-transparent outline-none"
              />
              <span className="font-normal text-[var(--muted)]">%</span>
            </label>
          </div>

          {platform.services.length === 0 ? (
            <NoServices
              platform={platform}
              copyFrom={draft.find((p) => p.id !== platform.id && p.services.length > 0)}
              onAdd={(name, unit) =>
                update(platform.id, (p) => ({ ...p, services: [...p.services, { id: slug(name), name, unit, price: 0 }] }))
              }
              onCopy={(src) => update(platform.id, (p) => ({ ...p, services: structuredClone(src.services) }))}
            />
          ) : (
            <ServicesTable
              platform={platform}
              others={draft.filter((p) => p.id !== platform.id)}
              onChange={(services) => update(platform.id, (p) => ({ ...p, services }))}
              onAddEverywhere={(svc, ids) =>
                setDraft((d) =>
                  d.map((p) =>
                    ids.includes(p.id) && !p.services.some((s) => s.name === svc.name)
                      ? { ...p, services: [...p.services, { ...svc }] }
                      : p,
                  ),
                )
              }
            />
          )}
        </div>
      )}
    </Rail>
  );
}

function FirstSource({ onAdd }: { onAdd: (name: string, fee: number) => void }) {
  const [name, setName] = useState("Rover");
  const [fee, setFee] = useState("20");
  const pick = (n: string) => {
    setName(n === "Other" ? "" : n);
    setFee(String(STANDARD_FEES[n.toLowerCase()] ?? 0));
  };
  return (
    <div className="flex flex-col gap-[22px] p-[24px]">
      <div className="flex items-center gap-[10px] text-[13px]">
        <span className="flex items-center gap-[8px] font-semibold text-[var(--ink)]">
          <span className="flex size-[22px] items-center justify-center rounded-full bg-[var(--accent)] text-[12px] text-white">1</span>
          Add a source
        </span>
        <span className="h-px w-[28px] bg-[var(--field-border)]" />
        <span className="flex items-center gap-[8px] font-medium text-[var(--muted)]">
          <span className="flex size-[22px] items-center justify-center rounded-full border border-[var(--field-border)] text-[12px] font-semibold">2</span>
          Add services &amp; prices
        </span>
      </div>
      <p className="text-[14px] leading-[21px] text-[var(--muted)]">
        Set up where your bookings come from, then the services you offer on each. Frankie uses these to fill in price, fee and net profit.
      </p>
      <div className="flex flex-col gap-[16px] rounded-[12px] bg-[var(--hover)] p-[24px]">
        <div className="flex items-center gap-[12px]">
          <span className="flex size-[40px] items-center justify-center rounded-full bg-[var(--surface)] text-[var(--accent)]">
            <Store className="size-[18px]" />
          </span>
          <div className="flex flex-col gap-[2px]">
            <span className="text-[15px] font-semibold text-[var(--ink)]">No booking sources yet</span>
            <span className="text-[13px] text-[var(--muted)]">Pick one to start, you can add more later</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-[8px]">
          {["Rover", "Wag", "Private", "Other"].map((n) => {
            const on = n === "Other" ? !["Rover", "Wag", "Private"].includes(name) : name === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => pick(n)}
                className={`flex items-center gap-[6px] rounded-[16px] px-[11px] py-[7px] text-[13px] font-semibold ${
                  on ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                }`}
              >
                {n === "Other" && <Plus className="size-[13px]" />}
                {n}
              </button>
            );
          })}
        </div>
        <form
          className="flex items-end gap-[10px]"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) onAdd(name, Number(fee) || 0);
          }}
        >
          <label className="flex flex-1 flex-col gap-[6px]">
            <span className="text-[12px] font-semibold text-[var(--muted)]">Source name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Care.com" className={`${FIELD} outline-none`} />
          </label>
          <label className="flex w-[110px] flex-col gap-[6px]">
            <span className="text-[12px] font-semibold text-[var(--muted)]">Platform fee</span>
            <span className={`${FIELD} justify-between`}>
              <input inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value.replace(/[^0-9.]/g, ""))} className="w-full min-w-0 bg-transparent outline-none" />
              <span className="text-[var(--muted)]">%</span>
            </span>
          </label>
          <Button type="submit" className="px-[16px] py-[11px]">
            Add
          </Button>
        </form>
        {STANDARD_FEES[name.toLowerCase()] !== undefined && STANDARD_FEES[name.toLowerCase()]! > 0 && (
          <span className="text-[12px] text-[var(--muted)]">
            {name}&apos;s standard sitter fee is {STANDARD_FEES[name.toLowerCase()]}%. Change it if yours is different.
          </span>
        )}
      </div>
    </div>
  );
}

function PlatformPicker({
  platforms,
  selected,
  onSelect,
  onAdd,
}: {
  platforms: Platform[];
  selected: Platform;
  onSelect: (id: string) => void;
  onAdd: (name: string, fee: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [fee, setFee] = useState("15");
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);
  const Chevron = open ? ChevronUp : ChevronDown;

  return (
    <div ref={ref} className="relative flex flex-col gap-[6px]">
      <FieldLabel>Platform</FieldLabel>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className={`${FIELD} text-left font-medium`}>
        <span className="flex-1">{selected.name}</span>
        <Chevron className="size-[16px] text-[var(--muted)]" />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 z-30 flex w-full flex-col rounded-[10px] bg-[var(--surface)] p-[6px] shadow-[0_10px_28px_#0000001F] ring-1 ring-[var(--line)]">
          {platforms.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onSelect(p.id);
                setOpen(false);
              }}
              className={`flex items-center gap-[10px] rounded-[7px] p-[10px] text-[14px] text-[var(--ink)] ${
                p.id === selected.id ? "bg-[var(--menu-active)] font-semibold" : "font-medium hover:bg-[var(--hover)]"
              }`}
            >
              {p.name}
              <span className="text-[12px] font-normal text-[var(--muted)]">{p.fee ? `${p.fee}% fee` : "No fee"}</span>
              <span className="flex-1" />
              {p.id === selected.id && <Check className="size-[16px] text-[var(--accent)]" />}
            </button>
          ))}
          <div className="my-[4px] h-px bg-[var(--line)]" />
          <form
            className="flex items-center gap-[8px] p-[8px]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              onAdd(name, Number(fee) || 0);
              setName("");
              setOpen(false);
            }}
          >
            <label className="flex flex-1 items-center gap-[8px] rounded-[7px] border border-[var(--field-border)] px-[10px] py-[8px] text-[14px] focus-within:border-[var(--accent)]">
              <Plus className="size-[15px] text-[var(--muted)]" />
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a platform" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[var(--muted)]" />
            </label>
            <label className="flex w-[72px] items-center justify-between rounded-[7px] border border-[var(--field-border)] px-[10px] py-[8px] text-[14px]">
              <input inputMode="decimal" aria-label="New platform fee" value={fee} onChange={(e) => setFee(e.target.value.replace(/[^0-9.]/g, ""))} className="w-full min-w-0 bg-transparent outline-none" />
              <span className="text-[var(--muted)]">%</span>
            </label>
            <button type="submit" className="rounded-[7px] bg-[var(--ink)] px-[12px] py-[8px] text-[13px] font-semibold text-white">
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function NoServices({
  platform,
  copyFrom,
  onAdd,
  onCopy,
}: {
  platform: Platform;
  copyFrom?: Platform;
  onAdd: (name: string, unit: Unit) => void;
  onCopy: (src: Platform) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-[14px] rounded-[12px] bg-[var(--hover)] px-[20px] py-[24px] text-center">
      <span className="flex size-[44px] items-center justify-center rounded-full bg-[var(--surface)] text-[var(--accent)]">
        <Tags className="size-[20px]" />
      </span>
      <span className="text-[15px] font-semibold text-[var(--ink)]">No {platform.name} services yet</span>
      <span className="text-[13px] text-[var(--muted)]">Pick the services you offer on {platform.name}, then set your price.</span>
      <div className="flex flex-wrap justify-center gap-[8px]">
        {PRESET_SERVICES.map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => onAdd(s.name, s.unit)}
            className="flex items-center gap-[5px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] px-[10px] py-[6px] text-[12px] font-semibold text-[var(--ink)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
          >
            <Plus className="size-[12px]" />
            {s.name}
          </button>
        ))}
      </div>
      {copyFrom && (
        <button type="button" onClick={() => onCopy(copyFrom)} className="flex items-center gap-[6px] pt-[6px] text-[13px] font-semibold text-[var(--accent)] hover:underline">
          <Copy className="size-[14px]" />
          Copy services and prices from {copyFrom.name}
        </button>
      )}
    </div>
  );
}

function ServicesTable({
  platform,
  others,
  onChange,
  onAddEverywhere,
}: {
  platform: Platform;
  others: Platform[];
  onChange: (s: Platform["services"]) => void;
  onAddEverywhere: (svc: Platform["services"][number], ids: string[]) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<Unit>("per visit");
  const [price, setPrice] = useState("");
  const [alsoAdd, setAlsoAdd] = useState(true);
  const keep = (p: number) => money(p - (p * platform.fee) / 100);

  const submit = () => {
    if (!name.trim()) return;
    const svc = { id: slug(name), name: name.trim(), unit, price: Number(price) || 0 };
    onChange([...platform.services, svc]);
    if (alsoAdd && others.length) onAddEverywhere(svc, others.map((o) => o.id));
    setAdding(false);
    setName("");
    setPrice("");
  };

  const priceInput = (value: string | number, onValue: (v: string) => void, label: string) => (
    <label className={`${SMALL_INPUT} w-[120px]`}>
      <span className="text-[var(--muted)]">$</span>
      <input inputMode="decimal" aria-label={label} value={value} onChange={(e) => onValue(e.target.value.replace(/[^0-9.]/g, ""))} className="w-full min-w-0 bg-transparent outline-none" />
    </label>
  );

  return (
    <div className="flex flex-col">
      <div className="flex border-b border-[var(--line)] pb-[8px] text-[12px] font-semibold text-[var(--muted)]">
        <span className="flex-1">Service</span>
        <span className="w-[150px]">Your price</span>
        <span className="w-[80px] text-right">You keep</span>
      </div>

      {platform.services.map((s, i) => (
        <div key={`${s.id}-${i}`} className="group flex items-center border-b border-[var(--line)] py-[12px]">
          <div className="flex flex-1 flex-col gap-[2px]">
            <span className="text-[14px] font-semibold text-[var(--ink)]">{s.name}</span>
            <span className="text-[12px] text-[var(--muted)]">{s.unit}</span>
          </div>
          <div className="flex w-[150px] items-center gap-[6px]">
            {priceInput(s.price || "", (v) => onChange(platform.services.map((x, j) => (j === i ? { ...x, price: Number(v) || 0 } : x))), `${s.name} price`)}
            <button
              type="button"
              aria-label={`Remove ${s.name}`}
              onClick={() => onChange(platform.services.filter((_, j) => j !== i))}
              className="text-[var(--muted)] opacity-0 group-hover:opacity-100 hover:text-[var(--danger)] focus:opacity-100"
            >
              <Trash2 className="size-[14px]" />
            </button>
          </div>
          <span className="w-[80px] text-right text-[14px] font-semibold text-[var(--accent)]">{keep(s.price)}</span>
        </div>
      ))}

      {adding ? (
        <div className="flex flex-col gap-[12px] border-b border-[var(--line)] py-[12px]">
          <div className="flex items-center">
            <div className="flex flex-1 gap-[8px] pr-[12px]">
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Service name"
                className="min-w-0 flex-1 rounded-[8px] border border-[var(--accent)] px-[10px] py-[8px] text-[14px] outline-none"
              />
              <label className="relative flex items-center rounded-[8px] border border-[var(--field-border)] text-[13px]">
                <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)} aria-label="Unit" className="appearance-none bg-transparent py-[8px] pr-[26px] pl-[10px] outline-none">
                  {UNITS.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-[8px] size-[13px] text-[var(--muted)]" />
              </label>
            </div>
            <div className="w-[150px]">{priceInput(price, setPrice, "New service price")}</div>
            <span className="w-[80px] text-right text-[14px] font-semibold text-[var(--accent)]">{keep(Number(price) || 0)}</span>
          </div>
          <div className="flex items-center gap-[16px]">
            {others.length > 0 && (
              <span className="flex cursor-pointer items-center gap-[8px] text-[13px] text-[var(--ink)]" onClick={() => setAlsoAdd((a) => !a)}>
                <Checkbox checked={alsoAdd} onChange={setAlsoAdd} label="Also add to other platforms" />
                Also add to {others.map((o) => o.name).join(" and ")}
              </span>
            )}
            <span className="flex-1" />
            <button type="button" onClick={() => setAdding(false)} className="text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
              Cancel
            </button>
            <button type="button" onClick={submit} className="rounded-[7px] bg-[var(--ink)] px-[12px] py-[7px] text-[13px] font-semibold text-white">
              Add
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-[6px] self-start pt-[14px] text-[13px] font-semibold text-[var(--accent)] hover:underline">
          <Plus className="size-[14px]" />
          Add service
        </button>
      )}
    </div>
  );
}
