"use client";

import { Calendar, ChevronDown, Clock3, Info, PiggyBank, Search, UserPlus, WandSparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import posthog from "posthog-js";
import { TIMES, TODAY, addDays, daysBetween, longDate, money, shortDate } from "@/lib/format";
import { initials, useStore, clientStats } from "@/lib/store";
import type { Booking, Client, Unit } from "@/lib/seed";
import {
  Button,
  FIELD,
  FieldLabel,
  INPUT,
  Menu,
  MenuItem,
  PlatformPill,
  Rail,
  Switch,
  useDismiss,
} from "@/components/ui";

const TAX_RATE = 0.3;
const UNIT_WORD: Record<Unit, [string, string]> = {
  "per night": ["night", "nights"],
  "per visit": ["visit", "visits"],
  "per 30 min": ["walk", "walks"],
  "per day": ["day", "days"],
  "per walk": ["walk", "walks"],
};
const UNIT_SHORT: Record<Unit, string> = {
  "per night": "night",
  "per visit": "visit",
  "per 30 min": "30 min",
  "per day": "day",
  "per walk": "walk",
};

const AutoTag = () => (
  <span className="flex shrink-0 items-center gap-[4px] rounded-[5px] bg-[var(--accent-soft)] px-[6px] py-[2px] text-[11px] font-semibold text-[var(--accent)]">
    <WandSparkles className="size-[11px]" />
    From rates
  </span>
);

export function AddBookingRail({
  initial,
  prefillClientId,
  onClose,
}: {
  initial?: Booking;
  prefillClientId?: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { platforms, clients, bookings, addBookings, updateBooking, addClient, showToast, requestClient } = useStore();

  const prefill = useMemo(() => {
    const c = clients.find((x) => x.id === (initial?.clientId ?? prefillClientId));
    return c ? pickClient(c) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pickClient(c: Client) {
    const stats = clientStats(c, bookings);
    const platform = platforms.find((p) => p.id === c.platforms[0]) ?? platforms[0];
    const service =
      platform?.services.find((s) => s.name === stats.lastService)?.name ?? platform?.services[0]?.name ?? "";
    return {
      id: c.id,
      client: c.name,
      pet: c.pets[0] ? `${c.pets[0].name} · ${c.pets[0].kind}` : "",
      platform: platform?.id ?? "",
      service,
    };
  }

  const [client, setClient] = useState(initial?.client ?? prefill?.client ?? "");
  const [clientId, setClientId] = useState<string | null>(initial?.clientId ?? prefill?.id ?? null);
  const [knownClient, setKnownClient] = useState(Boolean(initial || prefill));
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [pet, setPet] = useState(initial?.pet ?? prefill?.pet ?? "");
  const [platformId, setPlatformId] = useState(initial?.platform ?? prefill?.platform ?? platforms[0]?.id ?? "");
  const [service, setService] = useState(
    initial?.service ?? prefill?.service ?? platforms.find((p) => p.id === platformId)?.services[0]?.name ?? "",
  );
  const [start, setStart] = useState(initial?.start ?? TODAY);
  const [end, setEnd] = useState(initial?.end ?? initial?.start ?? TODAY);
  const [timesOn, setTimesOn] = useState(Boolean(initial?.startTime));
  const [startTime, setStartTime] = useState(initial?.startTime ?? "9:00 AM");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "6:00 PM");
  const [repeatOn, setRepeatOn] = useState(false);
  const [every, setEvery] = useState(2);
  const [repeatCount, setRepeatCount] = useState(6);
  const [priceOverride, setPriceOverride] = useState<string | null>(initial ? String(initial.price) : null);
  const [feeOverride, setFeeOverride] = useState<string | null>(initial ? String(initial.feePct) : null);
  const [platformMenu, setPlatformMenu] = useState(false);
  const [error, setError] = useState("");

  const suggestRef = useRef<HTMLDivElement>(null);
  const platformRef = useRef<HTMLDivElement>(null);
  useDismiss(suggestRef, () => setSuggestOpen(false), suggestOpen);
  useDismiss(platformRef, () => setPlatformMenu(false), platformMenu);

  const platform = platforms.find((p) => p.id === platformId);
  const rate = platform?.services.find((s) => s.name === service);
  const units = Math.max(1, daysBetween(start, end) + 1);
  const autoPrice = rate ? rate.price * units : 0;
  const price = priceOverride !== null ? Number(priceOverride) || 0 : autoPrice;
  const feePct = feeOverride !== null ? Number(feeOverride) || 0 : (platform?.fee ?? 0);
  const feeAmount = (price * feePct) / 100;
  const netValue = price - feeAmount;
  const unitWord = rate ? UNIT_WORD[rate.unit][units === 1 ? 0 : 1] : units === 1 ? "day" : "days";

  const q = client.trim().toLowerCase();
  const matches = q
    ? clients.filter((c) => c.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(q)) || c.name.toLowerCase().startsWith(q)).slice(0, 5)
    : [];

  const choose = (c: Client) => {
    const p = pickClient(c);
    setClient(p.client);
    setClientId(p.id);
    setPet(p.pet);
    setPlatformId(p.platform);
    setService(p.service);
    setPriceOverride(null);
    setFeeOverride(null);
    setKnownClient(true);
    setSuggestOpen(false);
  };

  const save = () => {
    if (!client.trim()) return setError("Add a client name.");
    if (!pet.trim()) return setError("Add a pet name.");
    if (!platform) return setError("Pick a platform.");
    if (!service) return setError(`Add a service for ${platform.name} in Service rates first.`);
    if (end < start) return setError("The end date is before the start date.");

    // Link to the picked client, or an existing one with the same name; otherwise create a new client record.
    const name = client.trim();
    let id = clientId ?? clients.find((c) => c.name.toLowerCase() === name.toLowerCase())?.id;
    const isNew = !id;
    if (!id) {
      const [petName, kind = "Pet"] = pet.split("·").map((s) => s.trim());
      id = addClient({ name, pets: [{ name: petName!, kind }], platforms: [platform.id], since: "Dec 2026" }).id;
    }
    const newClientId = id;
    const openNewClient = {
      label: "Add details",
      onClick: () => {
        requestClient(newClientId);
        router.push("/clients");
      },
    };

    const base = {
      clientId: id,
      pet: pet.trim(),
      platform: platform.id,
      service,
      price,
      feePct,
      start,
      end: end !== start ? end : undefined,
      startTime: timesOn ? startTime : undefined,
      endTime: timesOn ? endTime : undefined,
    };

    if (initial) {
      updateBooking(initial.id, base);
      posthog.capture("booking_updated", { price, fee_pct: feePct, is_new_client: isNew });
      showToast(isNew ? { message: `Booking updated · ${name} added as a new client`, action: openNewClient } : { message: "Booking updated" });
    } else {
      const count = repeatOn ? repeatCount : 1;
      addBookings(
        Array.from({ length: count }, (_, i) => ({
          ...base,
          start: addDays(start, i * every * 7),
          end: base.end ? addDays(base.end, i * every * 7) : undefined,
        })),
      );
      posthog.capture("booking_created", {
        booking_count: count,
        is_recurring: count > 1,
        price,
        fee_pct: feePct,
        net: netValue,
        is_new_client: isNew,
      });
      const added = count > 1 ? `${count} bookings added` : `Booking added for ${name}`;
      showToast(isNew ? { message: `${added} · new client created`, action: openNewClient } : { message: added });
    }
    onClose();
  };

  const select = "w-full appearance-none bg-transparent outline-none";
  const DATE_INPUT = "w-[92px] min-w-0 bg-transparent outline-none [&::-webkit-calendar-picker-indicator]:hidden";

  return (
    <Rail
      title={initial ? "Edit booking" : "New booking"}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" className="px-[16px] py-[10px]" onClick={onClose}>
            Cancel
          </Button>
          <Button className="px-[18px] py-[10px]" onClick={save}>
            Save booking
          </Button>
        </>
      }
    >
      <div className={`flex flex-col p-[24px] ${timesOn || repeatOn ? "gap-[14px]" : "gap-[20px]"}`}>
        <div className="flex flex-col gap-[14px] sm:flex-row">
          <div ref={suggestRef} className="relative flex min-w-0 flex-1 flex-col gap-[6px]">
            <FieldLabel htmlFor="bk-client">Client name</FieldLabel>
            <label className={FIELD}>
              <Search className="size-[15px] shrink-0 text-[var(--muted)]" />
              <input
                id="bk-client"
                autoFocus={!initial && !prefill}
                autoComplete="off"
                value={client}
                onChange={(e) => {
                  setClient(e.target.value);
                  setClientId(null);
                  setKnownClient(false);
                  setSuggestOpen(true);
                }}
                onFocus={() => !knownClient && setSuggestOpen(true)}
                placeholder="Search or add client"
                className={INPUT}
              />
            </label>
            {!suggestOpen && q && !clientId && !clients.some((c) => c.name.toLowerCase() === q) && (
              <span className="flex items-center gap-[6px] text-[12px] text-[var(--accent)]">
                <UserPlus className="size-[13px]" />
                New client · add their details on the Clients page later
              </span>
            )}
            {suggestOpen && q && (
              <div className="absolute top-[calc(100%+6px)] left-0 z-30 flex w-[472px] max-w-[calc(100vw-48px)] flex-col rounded-[10px] bg-[var(--surface)] p-[6px] shadow-[0_10px_28px_#0000001F] ring-1 ring-[var(--line)]">
                {matches.length > 0 && (
                  <span className="px-[10px] pt-[6px] pb-[4px] text-[11px] font-semibold tracking-[0.8px] text-[var(--muted)]">
                    PREVIOUS CLIENTS
                  </span>
                )}
                {matches.map((c, i) => {
                  const stats = clientStats(c, bookings);
                  const pid = c.platforms[0] ?? "other";
                  const idx = c.name.toLowerCase().indexOf(q);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => choose(c)}
                      className={`flex items-center gap-[12px] rounded-[7px] p-[10px] text-left ${i === 0 ? "bg-[var(--menu-active)]" : "hover:bg-[var(--hover)]"}`}
                    >
                      <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-[var(--chip)] text-[12px] font-semibold text-[var(--ink)]">
                        {initials(c.name)}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                        <span className="text-[14px] font-medium text-[var(--ink)]">
                          {c.name.slice(0, idx)}
                          <b className="font-bold">{c.name.slice(idx, idx + q.length)}</b>
                          {c.name.slice(idx + q.length)}
                        </span>
                        <span className="truncate text-[12px] text-[var(--muted)]">
                          {[c.pets[0]?.name, c.pets[0]?.kind, stats.last && `Last: ${stats.lastService ?? "Booking"} · ${shortDate(stats.last)}`]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                      <PlatformPill id={pid} name={platforms.find((p) => p.id === pid)?.name ?? "Other"} />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setKnownClient(true);
                    setSuggestOpen(false);
                  }}
                  className={`flex items-center gap-[8px] p-[10px] text-[14px] font-semibold text-[var(--accent)] hover:bg-[var(--hover)] ${matches.length ? "border-t border-[var(--line)]" : ""}`}
                >
                  <UserPlus className="size-[16px]" />
                  Add “{client.trim()}” as a new client
                </button>
                <div className="flex items-center gap-[6px] rounded-[6px] bg-[var(--hover)] px-[10px] py-[8px] text-[12px] text-[var(--muted)]">
                  <WandSparkles className="size-[13px]" />
                  Picking a client fills in their pets, platform and usual service
                </div>
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <FieldLabel htmlFor="bk-pet">Pet name</FieldLabel>
            <label className={FIELD}>
              <Search className="size-[15px] shrink-0 text-[var(--muted)]" />
              <input
                id="bk-pet"
                list="bk-pets"
                autoComplete="off"
                value={pet}
                onChange={(e) => setPet(e.target.value)}
                placeholder="Search or add pet"
                className={INPUT}
              />
              <datalist id="bk-pets">
                {clients
                  .find((c) => c.name === client)
                  ?.pets.map((p) => <option key={p.name} value={`${p.name} · ${p.kind}`} />)}
              </datalist>
            </label>
          </div>
        </div>

        <div ref={platformRef} className="relative flex flex-col gap-[6px]">
          <FieldLabel>Platform</FieldLabel>
          <button type="button" className={`${FIELD} text-left`} onClick={() => setPlatformMenu((o) => !o)} aria-expanded={platformMenu}>
            <span className="flex-1">{platform?.name ?? "Pick a platform"}</span>
            <ChevronDown className="size-[16px] text-[var(--muted)]" />
          </button>
          {platformMenu && (
            <Menu className="top-[calc(100%+6px)] left-0 w-full">
              {platforms.map((p) => (
                <MenuItem
                  key={p.id}
                  active={p.id === platformId}
                  onClick={() => {
                    setPlatformId(p.id);
                    setService(p.services.find((s) => s.name === service)?.name ?? p.services[0]?.name ?? "");
                    setFeeOverride(null);
                    setPriceOverride(null);
                    setPlatformMenu(false);
                  }}
                >
                  {p.name}
                  <span className="text-[12px] font-normal text-[var(--muted)]">{p.fee ? `${p.fee}% fee` : "No fee"}</span>
                </MenuItem>
              ))}
            </Menu>
          )}
        </div>

        <div className="flex flex-col gap-[14px] sm:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <FieldLabel htmlFor="bk-service">Service type</FieldLabel>
            <label className={`${FIELD} relative`}>
              <select
                id="bk-service"
                value={service}
                onChange={(e) => {
                  setService(e.target.value);
                  setPriceOverride(null);
                }}
                className={select}
              >
                {platform?.services.length === 0 && <option value="">No services yet</option>}
                {platform?.services.map((s) => (
                  <option key={s.id}>{s.name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] size-[16px] text-[var(--muted)]" />
            </label>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <FieldLabel>Rate</FieldLabel>
            <div className={`${FIELD} gap-[4px]`}>
              {rate ? (
                <>
                  <span>{money(rate.price, { cents: false })}</span>
                  <span className="text-[var(--muted)]">/ {UNIT_SHORT[rate.unit]}</span>
                  <span className="flex-1" />
                  <AutoTag />
                </>
              ) : (
                <span className="text-[var(--muted)]">No saved rate</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-[10px]">
          <FieldLabel>Date of service</FieldLabel>
          <div className="flex flex-wrap items-center gap-x-[16px] gap-y-[10px]">
            <div className={`${FIELD} min-w-[240px] flex-1`}>
              <Calendar className="size-[15px] shrink-0 text-[var(--muted)]" />
              <input
                type="date"
                aria-label="Start date"
                value={start}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setStart(e.target.value);
                  if (end < e.target.value) setEnd(e.target.value);
                }}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className={DATE_INPUT}
              />
              <span className="text-[var(--muted)]">–</span>
              <input
                type="date"
                aria-label="End date"
                value={end}
                min={start}
                onChange={(e) => e.target.value && setEnd(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className={DATE_INPUT}
              />
            </div>
            <Switch checked={timesOn} onChange={setTimesOn} label="Times" />
            {!initial && <Switch checked={repeatOn} onChange={setRepeatOn} label="Repeats" />}
          </div>
        </div>

        {timesOn && (
          <div className="flex flex-col gap-[14px] sm:flex-row">
            {(
              [
                ["Start time", start, startTime, setStartTime],
                ["End time", end, endTime, setEndTime],
              ] as const
            ).map(([label, day, value, set]) => (
              <div key={label} className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <span className="flex gap-[6px] text-[12px] text-[var(--muted)]">
                  <b className="font-semibold">{label}</b>· {shortDate(day)}
                </span>
                <label className={`${FIELD} relative`}>
                  <Clock3 className="size-[15px] shrink-0 text-[var(--muted)]" />
                  <select value={value} onChange={(e) => set(e.target.value)} className={select} aria-label={label}>
                    {TIMES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-[12px] size-[16px] text-[var(--muted)]" />
                </label>
              </div>
            ))}
          </div>
        )}

        {repeatOn && !initial && (
          <div className="flex gap-[10px] rounded-[10px] bg-[var(--hover)] p-[12px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <span className="text-[12px] font-semibold text-[var(--muted)]">Every</span>
              <label className="relative flex items-center rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[10px] py-[8px] text-[13px]">
                <select value={every} onChange={(e) => setEvery(Number(e.target.value))} className={select} aria-label="Repeat every">
                  {[1, 2, 3, 4].map((w) => (
                    <option key={w} value={w}>
                      {w === 1 ? "1 week" : `${w} weeks`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-[10px] size-[14px] text-[var(--muted)]" />
              </label>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <span className="text-[12px] font-semibold text-[var(--muted)]">Ends</span>
              <label className="relative flex items-center rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[10px] py-[8px] text-[13px]">
                <select value={repeatCount} onChange={(e) => setRepeatCount(Number(e.target.value))} className={select} aria-label="Ends after">
                  {[2, 3, 4, 6, 8, 10, 12].map((c) => (
                    <option key={c} value={c}>
                      After {c} bookings
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-[10px] size-[14px] text-[var(--muted)]" />
              </label>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-[14px] sm:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <FieldLabel htmlFor="bk-price">Service price</FieldLabel>
            <label className={FIELD}>
              <span>$</span>
              <input
                id="bk-price"
                inputMode="decimal"
                value={priceOverride ?? autoPrice.toFixed(2)}
                onChange={(e) => setPriceOverride(e.target.value.replace(/[^0-9.]/g, ""))}
                className={INPUT}
              />
              {priceOverride === null && rate && <AutoTag />}
            </label>
            {rate && (
              <span className="text-[12px] text-[var(--muted)]">
                {service} {money(rate.price, { cents: false })}/{UNIT_SHORT[rate.unit]} × {units} {unitWord}
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <FieldLabel htmlFor="bk-fee">Fee</FieldLabel>
            <label className={`${FIELD} gap-[4px]`}>
              <input
                id="bk-fee"
                inputMode="decimal"
                value={feeOverride ?? String(platform?.fee ?? 0)}
                onChange={(e) => setFeeOverride(e.target.value.replace(/[^0-9.]/g, ""))}
                className={`${INPUT} max-w-[40px]`}
              />
              <span className="text-[var(--muted)]">%</span>
              <span className="flex-1" />
              {feeOverride === null && <AutoTag />}
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-[8px] rounded-[10px] bg-[var(--accent-soft)] p-[16px] text-[14px] text-[var(--accent)]">
          <div className="flex justify-between">
            <span className="flex gap-[6px]">
              Service price
              {rate && priceOverride === null && (
                <span className="text-[var(--muted)]">
                  ({units} {unitWord} × {money(rate.price, { cents: false })})
                </span>
              )}
            </span>
            <span>{money(price)}</span>
          </div>
          <div className="flex justify-between">
            <span>Fee ({feePct}%)</span>
            <span>{feeAmount ? money(-feeAmount) : "$0.00"}</span>
          </div>
          <div className="h-px bg-[var(--summary-line)]" />
          <div className="flex items-center justify-between">
            <span className="font-semibold">Net profit</span>
            <span className="text-[20px] font-bold">{money(netValue)}</span>
          </div>
          <div className="flex items-center justify-between rounded-[8px] bg-[var(--warning-soft)] px-[10px] py-[8px] font-semibold text-[var(--warning)]">
            <span className="flex items-center gap-[6px]">
              <PiggyBank className="size-[15px]" />
              Save for taxes (30%)
              <span title="An estimate at a flat 30% of net, not tax advice.">
                <Info className="size-[12px]" aria-label="Estimate, not tax advice" />
              </span>
            </span>
            <span>{money(netValue * TAX_RATE)}</span>
          </div>
          <div className="flex justify-between px-[10px] text-[13px]">
            <span className="text-[var(--muted)]">Take-home after tax</span>
            <span className="font-semibold text-[var(--ink)]">{money(netValue * (1 - TAX_RATE))}</span>
          </div>
          {repeatOn && !initial && (
            <span className="px-[10px] text-[12px] text-[var(--muted)]">
              × {repeatCount} bookings, every {every === 1 ? "week" : `${every} weeks`} from {longDate(start)}
            </span>
          )}
        </div>

        {error && <p className="text-[13px] font-medium text-[var(--danger)]">{error}</p>}
      </div>
    </Rail>
  );
}
