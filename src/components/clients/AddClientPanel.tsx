"use client";

import { ChevronDown, ChevronRight, Mail, MapPin, Phone, Plus, Trash2, X } from "lucide-react";
import { useRef, useState } from "react";
import posthog from "posthog-js";
import { clientStats, initials, platformName, useStore } from "@/lib/store";
import type { Client } from "@/lib/seed";
import { Button, Checkbox, FIELD, FieldLabel, INPUT, Rail, useDismiss } from "@/components/ui";

const PET_TYPES = ["Dog", "Cat", "Rabbit", "Reptile", "Other"];
const SECTION_TITLE = "text-[12px] font-bold tracking-[0.6px] text-[var(--muted)]";

type PetDraft = { key: number; name: string; type: string; details: string; notes: string; open: boolean };
let petKey = 0;
const newPet = (): PetDraft => ({ key: ++petKey, name: "", type: "", details: "", notes: "", open: true });

/** New client form; pass `initial` to edit an existing client instead. */
export function AddClientPanel({
  initial,
  onClose,
  onAdded,
  onOpenExisting,
  onBook,
}: {
  initial?: Client;
  onClose: () => void;
  onAdded: (c: Client) => void;
  onOpenExisting: (c: Client) => void;
  onBook: (c: Client) => void;
}) {
  const { platforms, clients, bookings, addClient, updateClient, showToast } = useStore();
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [platformIds, setPlatformIds] = useState<string[]>(initial?.platforms ?? (platforms[0] ? [platforms[0].id] : []));
  const [pets, setPets] = useState<PetDraft[]>(() =>
    initial
      ? initial.pets.length
        ? initial.pets.map((p) => ({ key: ++petKey, name: p.name, type: p.kind === "Pet" ? "" : p.kind, details: p.meta ?? "", notes: p.notes ?? "", open: false }))
        : [newPet()]
      : [newPet()],
  );
  const [error, setError] = useState("");

  const firstName = name.trim().split(/\s+/)[0] || "this client";
  const match = clients.find((c) => c.id !== initial?.id && c.name.toLowerCase() === name.trim().toLowerCase());
  const matchStats = match ? clientStats(match, bookings) : null;

  const updatePet = (key: number, patch: Partial<PetDraft>) => setPets((ps) => ps.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  const save = (thenBook: boolean) => {
    if (!name.trim()) return setError("Add the client's name.");
    const details = {
      name: name.trim(),
      pets: pets
        .filter((p) => p.name.trim())
        .map((p) => ({ name: p.name.trim(), kind: p.type || "Pet", meta: p.details.trim() || undefined, notes: p.notes.trim() || undefined })),
      platforms: platformIds,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      address: address.trim() || undefined,
    };
    if (initial) {
      const c = updateClient(initial.id, details);
      posthog.capture("client_updated", { pet_count: details.pets.length, platform_count: details.platforms.length });
      showToast({ message: `${c.name} updated` });
      return onAdded(c);
    }
    const c = addClient({ ...details, since: "Dec 2026" });
    posthog.capture("client_created", {
      pet_count: details.pets.length,
      platform_count: details.platforms.length,
      has_contact_details: Boolean(details.phone || details.email || details.address),
      then_book: thenBook,
    });
    if (thenBook) return onBook(c);
    showToast({ message: `${c.name} added`, action: { label: "Add booking", onClick: () => onBook(c) } });
    onAdded(c);
  };

  return (
    <Rail
      title={initial ? "Edit client" : "New client"}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" className="px-[16px] py-[10px]" onClick={onClose}>
            Cancel
          </Button>
          {!initial && (
            <Button variant="secondary" className="px-[16px] py-[10px]" onClick={() => save(true)}>
              Save &amp; add booking
            </Button>
          )}
          <Button className="px-[18px] py-[10px]" onClick={() => save(false)}>
            {initial ? "Save changes" : "Save client"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-[24px] p-[24px]">
        <section className="flex flex-col gap-[14px]">
          <h3 className={SECTION_TITLE}>CLIENT</h3>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel htmlFor="cl-name">Name</FieldLabel>
            <label className={FIELD}>
              <input id="cl-name" autoFocus={!initial} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jordan Lee" className={INPUT} />
            </label>
            {match && matchStats && (
              <>
                <div className="flex items-center gap-[12px] rounded-[10px] bg-[var(--warning-soft)] p-[12px]">
                  <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[12px] font-semibold text-[var(--ink)]">
                    {initials(match.name)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="text-[13px] font-semibold text-[var(--warning)]">{match.name} is already a client</span>
                    <span className="truncate text-[12px] text-[var(--muted)]">
                      {[
                        ...match.pets.slice(0, 1).flatMap((p) => [p.name, p.kind]),
                        ...match.platforms.map((p) => platformName(platforms, p)),
                        `${matchStats.count} bookings`,
                      ].join(" · ")}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenExisting(match)}
                    className="rounded-[7px] border border-[var(--field-border)] bg-[var(--surface)] px-[10px] py-[6px] text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--hover)]"
                  >
                    Open
                  </button>
                </div>
                <p className="text-[12px] leading-[1.4] text-[var(--muted)]">
                  Different person with the same name? Save anyway and add a pet to tell them apart.
                </p>
              </>
            )}
          </div>

          <div className="flex flex-col gap-[14px] sm:flex-row">
            <TextField id="cl-phone" label="Phone" icon={<Phone className="size-[15px] text-[var(--muted)]" />} value={phone} onChange={setPhone} placeholder="(415) 555-0100" type="tel" />
            <TextField id="cl-email" label="Email" icon={<Mail className="size-[15px] text-[var(--muted)]" />} value={email} onChange={setEmail} placeholder="name@email.com" type="email" />
          </div>
          <TextField id="cl-address" label="Address" icon={<MapPin className="size-[15px] text-[var(--muted)]" />} value={address} onChange={setAddress} placeholder="Street, city" />

          <PlatformMultiSelect value={platformIds} onChange={setPlatformIds} firstName={firstName} />
        </section>

        <section className="flex flex-col gap-[14px]">
          <h3 className={SECTION_TITLE}>PETS</h3>
          {pets.map((p) => (
            <PetCard
              key={p.key}
              pet={p}
              onChange={(patch) => updatePet(p.key, patch)}
              onRemove={() => setPets((ps) => ps.filter((x) => x.key !== p.key))}
            />
          ))}
          <button
            type="button"
            onClick={() => setPets((ps) => [...ps.map((p) => ({ ...p, open: false })), newPet()])}
            className="flex items-center gap-[6px] self-start text-[13px] font-semibold text-[var(--accent)] hover:underline"
          >
            <Plus className="size-[15px]" />
            {pets.length ? "Add another pet" : "Add a pet"}
          </button>
        </section>

        {error && <p className="text-[13px] font-medium text-[var(--danger)]">{error}</p>}
      </div>
    </Rail>
  );
}

function TextField({
  id,
  label,
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  id: string;
  label: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <label className={`${FIELD} bg-[var(--surface)]`}>
        {icon}
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={INPUT} />
      </label>
    </div>
  );
}

function PlatformMultiSelect({ value, onChange, firstName }: { value: string[]; onChange: (v: string[]) => void; firstName: string }) {
  const { platforms } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  return (
    <div ref={ref} className="relative flex flex-col gap-[6px]">
      <FieldLabel>Books through</FieldLabel>
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen((o) => !o))}
        className="flex min-h-[42px] cursor-pointer flex-wrap items-center gap-[6px] rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] py-[6px] pr-[10px] pl-[6px] text-[14px]"
      >
        {value.length === 0 && <span className="pl-[6px] text-[var(--muted)]">Choose platforms</span>}
        {value.map((id) => (
          <span key={id} className="flex items-center gap-[4px] rounded-[6px] bg-[var(--chip)] py-[4px] pr-[6px] pl-[8px] text-[13px] font-medium text-[var(--ink)]">
            {platformName(platforms, id)}
            <button
              type="button"
              aria-label={`Remove ${platformName(platforms, id)}`}
              onClick={(e) => {
                e.stopPropagation();
                toggle(id);
              }}
              className="text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <X className="size-[13px]" />
            </button>
          </span>
        ))}
        <span className="flex-1" />
        <ChevronDown className="size-[15px] text-[var(--muted)]" />
      </div>
      <p className="text-[12px] text-[var(--muted)]">
        Pick every platform {firstName} books through. New bookings start with the first one.
      </p>
      {open && (
        <div className="absolute top-[70px] left-0 z-30 flex w-full flex-col rounded-[10px] bg-[var(--surface)] p-[6px] shadow-[0_10px_28px_#0000001F] ring-1 ring-[var(--line)]">
          {platforms.map((p) => (
            <div
              key={p.id}
              onClick={() => toggle(p.id)}
              className="flex cursor-pointer items-center gap-[10px] rounded-[7px] p-[10px] text-[14px] text-[var(--ink)] hover:bg-[var(--hover)]"
            >
              <Checkbox checked={value.includes(p.id)} onChange={() => toggle(p.id)} label={p.name} />
              {p.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PetCard({ pet, onChange, onRemove }: { pet: PetDraft; onChange: (p: Partial<PetDraft>) => void; onRemove: () => void }) {
  const summary = [pet.type, pet.details].filter(Boolean).join(" · ") || (pet.open ? "Choose a type" : "No details yet");
  const Chevron = pet.open ? ChevronDown : ChevronRight;
  return (
    <div className={`flex flex-col rounded-[10px] bg-[var(--hover)] ${pet.open ? "gap-[14px] p-[16px]" : "px-[14px] py-[10px]"}`}>
      <div className="flex items-center gap-[10px]">
        <button
          type="button"
          onClick={() => onChange({ open: !pet.open })}
          aria-expanded={pet.open}
          className="flex min-w-0 flex-1 items-center gap-[10px] text-left"
        >
          <Chevron className="size-[16px] shrink-0 text-[var(--muted)]" />
          <span className="flex min-w-0 flex-col gap-[1px]">
            <span className={`truncate text-[14px] font-semibold ${pet.name ? "text-[var(--ink)]" : "text-[var(--muted)]"}`}>
              {pet.name || "New pet"}
            </span>
            <span className="truncate text-[12px] text-[var(--muted)]">{summary}</span>
          </span>
        </button>
        <button type="button" onClick={onRemove} aria-label={`Remove ${pet.name || "pet"}`} className="rounded-[6px] p-[4px] text-[var(--muted)] hover:text-[var(--danger)]">
          <Trash2 className="size-[15px]" />
        </button>
      </div>

      {pet.open && (
        <>
          <div className="flex flex-col gap-[12px] sm:flex-row">
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              <FieldLabel htmlFor={`pet-name-${pet.key}`}>Pet name</FieldLabel>
              <label className={FIELD}>
                <input id={`pet-name-${pet.key}`} value={pet.name} onChange={(e) => onChange({ name: e.target.value })} placeholder="e.g. Biscuit" className={INPUT} />
              </label>
            </div>
            <div className="flex flex-col gap-[6px] sm:w-[170px]">
              <FieldLabel htmlFor={`pet-type-${pet.key}`}>Type</FieldLabel>
              <label className={`${FIELD} relative`}>
                <select
                  id={`pet-type-${pet.key}`}
                  value={pet.type}
                  onChange={(e) => onChange({ type: e.target.value })}
                  className={`w-full appearance-none bg-transparent outline-none ${pet.type ? "" : "text-[var(--muted)]"}`}
                >
                  <option value="">Choose</option>
                  {(PET_TYPES.includes(pet.type) || !pet.type ? PET_TYPES : [...PET_TYPES, pet.type]).map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-[12px] size-[15px] text-[var(--muted)]" />
              </label>
            </div>
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel htmlFor={`pet-details-${pet.key}`}>Breed, age, weight</FieldLabel>
            <label className={FIELD}>
              <input id={`pet-details-${pet.key}`} value={pet.details} onChange={(e) => onChange({ details: e.target.value })} placeholder="Optional" className={INPUT} />
            </label>
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel htmlFor={`pet-notes-${pet.key}`}>Care notes</FieldLabel>
            <textarea
              id={`pet-notes-${pet.key}`}
              rows={3}
              value={pet.notes}
              onChange={(e) => onChange({ notes: e.target.value })}
              placeholder="Feeding, meds, quirks…"
              className="resize-none rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[12px] py-[10px] text-[14px] leading-[1.45] text-[var(--ink)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_#1E6B4733]"
            />
            <span className="text-[12px] text-[var(--muted)]">Shows on every booking for {pet.name.trim() || "this pet"}</span>
          </div>
        </>
      )}
    </div>
  );
}

