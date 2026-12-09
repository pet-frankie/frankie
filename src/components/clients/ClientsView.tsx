"use client";

import {
  ArrowDownUp,
  CalendarPlus,
  Bird,
  Cat,
  Dog,
  ListFilter,
  Mail,
  MapPin,
  PawPrint,
  Phone,
  Rabbit,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { dateRange, daysBetween, money, shortDate } from "@/lib/format";
import { clientStats, initials, net, platformName, useStore, type ClientStats } from "@/lib/store";
import type { Client } from "@/lib/seed";
import {
  Button,
  Checkbox,
  FIELD,
  FieldLabel,
  INPUT,
  Menu,
  MenuItem,
  PlatformDot,
  PlatformPill,
  Rail,
  SidePanel,
  WithPanel,
  useDismiss,
} from "@/components/ui";

type Sort = "net" | "name" | "recent";
const SORTS: { id: Sort; label: string }[] = [
  { id: "net", label: "Lifetime net" },
  { id: "name", label: "Name" },
  { id: "recent", label: "Last booking" },
];

const PET_ICONS: Record<string, typeof Dog> = { dog: Dog, dogs: Dog, cat: Cat, bird: Bird, rabbit: Rabbit };

export function ClientsView() {
  const router = useRouter();
  const { clients, bookings, platforms, requestBooking } = useStore();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("net");
  const [sources, setSources] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const q = query.trim().toLowerCase();
  const rows = clients
    .map((c) => ({ c, s: clientStats(c, bookings) }))
    .filter(({ c }) => !q || `${c.name} ${c.pets.map((p) => p.name).join(" ")}`.toLowerCase().includes(q))
    .filter(({ c }) => !sources.length || c.platforms.some((p) => sources.includes(p)))
    .sort((a, b) =>
      sort === "name" ? a.c.name.localeCompare(b.c.name) : sort === "recent" ? (b.s.last ?? "").localeCompare(a.s.last ?? "") : b.s.net - a.s.net,
    );
  const selected = rows.find((r) => r.c.id === selectedId);

  const bookFor = (c: Client) => {
    requestBooking({ client: c.name });
    router.push("/earnings");
  };

  const panel = adding ? (
    <AddClientRail
      onClose={() => setAdding(false)}
      onAdded={(c) => {
        setSelectedId(c.id);
        setAdding(false);
      }}
    />
  ) : selected ? (
    <ClientDetail client={selected.c} stats={selected.s} onBook={() => bookFor(selected.c)} onClose={() => setSelectedId(null)} />
  ) : null;

  return (
    <WithPanel panel={panel}>
      <main className="flex flex-col gap-[24px] px-4 lg:h-full lg:min-h-[640px] py-5 md:px-[40px] md:py-[32px]">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-[10px]">
            <h1 className="text-[24px] font-bold tracking-[-0.5px] text-[var(--ink)] sm:text-[28px]">Clients</h1>
          </div>
          <Button className="px-[16px] py-[10px]" onClick={() => {
              setSelectedId(null);
              setAdding(true);
            }}>
            <UserPlus className="size-[16px]" />
            Add client
          </Button>
        </header>

        <div className="flex lg:min-h-0 lg:flex-1">
          <section className="flex min-w-0 flex-1 flex-col lg:min-h-0 rounded-[12px] border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex flex-wrap items-center gap-[10px] border-b border-[var(--line)] px-[16px] py-[14px]">
              <label className="flex w-full items-center gap-[8px] rounded-[8px] border sm:w-[260px] border-[var(--field-border)] px-[12px] py-[8px] focus-within:border-[var(--accent)]">
                <Search className="size-[15px] shrink-0 text-[var(--muted)]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search clients or pets"
                  aria-label="Search clients or pets"
                  className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--muted)]"
                />
              </label>
              <div className="hidden flex-1 sm:block" />
              <Dropdown
                icon={<ArrowDownUp className="size-[15px]" />}
                label={SORTS.find((s) => s.id === sort)!.label}
                render={(close) =>
                  SORTS.map((s) => (
                    <MenuItem
                      key={s.id}
                      active={s.id === sort}
                      onClick={() => {
                        setSort(s.id);
                        close();
                      }}
                    >
                      {s.label}
                    </MenuItem>
                  ))
                }
              />
              <Dropdown
                icon={<ListFilter className="size-[15px]" />}
                label="Filters"
                badge={sources.length || undefined}
                render={() =>
                  platforms.map((p) => {
                    const on = sources.includes(p.id);
                    const toggle = () => setSources((s) => (on ? s.filter((x) => x !== p.id) : [...s, p.id]));
                    return (
                      <div key={p.id} className="flex cursor-pointer items-center gap-[10px] rounded-[7px] p-[10px] text-[14px] hover:bg-[var(--hover)]" onClick={toggle}>
                        <Checkbox checked={on} onChange={toggle} label={p.name} />
                        <PlatformDot id={p.id} />
                        {p.name}
                      </div>
                    );
                  })
                }
              />
            </div>

            <div className="lg:min-h-0 lg:flex-1 lg:overflow-auto">
              <div className="lg:min-w-[640px]">
                <div className="hidden h-[40px] items-center lg:flex border-b border-[var(--line)] bg-[var(--table-head)] px-[16px] text-[12px] font-semibold text-[var(--muted)]">
                  <span className="flex-1 px-[8px]">Client</span>
                  <span className="w-[170px] px-[8px]">Source</span>
                  <span className="w-[80px] px-[8px] text-right">Bookings</span>
                  <span className="w-[110px] px-[8px] text-right">Lifetime net</span>
                  <span className="w-[110px] px-[8px]">Last booking</span>
                </div>
                {rows.length === 0 && <p className="p-[32px] text-center text-[14px] text-[var(--muted)]">No clients match.</p>}
                {rows.map(({ c, s }) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setAdding(false);
                      setSelectedId(selectedId === c.id ? null : c.id);
                    }}
                    aria-current={selected?.c.id === c.id}
                    className={`flex min-h-[64px] w-full items-center border-b border-[var(--line)] px-[8px] py-[10px] text-left lg:h-[60px] lg:px-[16px] lg:py-0 text-[14px] text-[var(--ink)] ${
                      selected?.c.id === c.id ? "bg-[var(--selected)]" : "hover:bg-[var(--hover)]"
                    }`}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-[10px] px-[8px]">
                      <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[var(--chip)] text-[12px] font-semibold">{initials(c.name)}</span>
                      <span className="flex min-w-0 flex-col gap-[2px]">
                        <span className="truncate font-semibold">{c.name}</span>
                        <span className="truncate text-[12px] text-[var(--muted)]">{c.pets.map((p) => `${p.name} · ${p.kind}`).join(", ") || "No pets yet"}</span>
                        <span className="flex flex-wrap gap-[4px] pt-[4px] lg:hidden">
                          {c.platforms.map((p) => (
                            <PlatformPill key={p} id={p} name={platformName(platforms, p)} />
                          ))}
                        </span>
                      </span>
                    </span>
                    <span className="hidden w-[170px] flex-wrap gap-[6px] px-[8px] lg:flex">
                      {c.platforms.map((p) => (
                        <PlatformPill key={p} id={p} name={platformName(platforms, p)} />
                      ))}
                    </span>
                    <span className="hidden w-[80px] px-[8px] text-right lg:block">{s.count}</span>
                    <span className="flex shrink-0 flex-col items-end px-[8px] lg:w-[110px]">
                      <span className="font-semibold">{money(s.net, { cents: false })}</span>
                      <span className="text-[12px] text-[var(--muted)] lg:hidden">
                        {s.count} bookings{s.last ? ` · ${shortDate(s.last)}` : ""}
                      </span>
                    </span>
                    <span className="hidden w-[110px] px-[8px] text-[var(--muted)] lg:block">{s.last ? shortDate(s.last) : "—"}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

        </div>
      </main>
    </WithPanel>
  );
}

function Dropdown({
  icon,
  label,
  badge,
  render,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: number;
  render: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex items-center gap-[6px] rounded-[8px] border border-[var(--field-border)] px-[12px] py-[8px] text-[13px] font-semibold text-[var(--ink)] ${
          badge ? "bg-[var(--filter-active)]" : "hover:bg-[var(--hover)]"
        }`}
      >
        {icon}
        {label}
        {badge && <span className="flex size-[18px] items-center justify-center rounded-full bg-[var(--accent)] text-[11px] font-bold text-white">{badge}</span>}
      </button>
      {open && <Menu className="top-[calc(100%+6px)] right-0 w-[200px]">{render(() => setOpen(false))}</Menu>}
    </div>
  );
}

function ClientDetail({
  client,
  stats,
  onBook,
  onClose,
}: {
  client: Client;
  stats: ClientStats;
  onBook: () => void;
  onClose: () => void;
}) {
  const { platforms } = useStore();
  const contacts = [
    [Phone, client.phone],
    [Mail, client.email],
    [MapPin, client.address],
  ].filter(([, v]) => v) as [typeof Phone, string][];
  const firstName = client.name.split(" ")[0];

  return (
    <SidePanel label={`${client.name} details`} onClose={onClose} width="md:w-[400px]">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex flex-col gap-[14px] border-b border-[var(--line)] p-[24px]">
          <div className="flex items-start gap-[14px]">
            <span className="flex size-[48px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[16px] font-bold text-white">{initials(client.name)}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <h2 className="text-[20px] font-bold text-[var(--ink)]">{client.name}</h2>
              <div className="flex flex-wrap items-center gap-[6px]">
                {client.platforms.map((p) => (
                  <PlatformPill key={p} id={p} name={platformName(platforms, p)} />
                ))}
                {client.since && <span className="text-[12px] text-[var(--muted)]">Client since {client.since}</span>}
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close client details" className="rounded-[6px] p-[4px] text-[var(--muted)] hover:bg-[var(--hover)]">
              <X className="size-[18px]" />
            </button>
          </div>
          {contacts.length > 0 && (
            <div className="flex flex-col gap-[8px]">
              {contacts.map(([Icon, v]) => (
                <span key={v} className="flex items-center gap-[10px] text-[13px] text-[var(--ink)]">
                  <Icon className="size-[15px] text-[var(--muted)]" />
                  {v}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 border-b border-[var(--line)]">
          {[
            ["Lifetime net", money(stats.net, { cents: false })],
            ["Bookings", String(stats.count)],
            ["Avg net", stats.count ? money(stats.net / stats.count, { cents: false }) : "—"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col gap-[4px] px-[24px] py-[16px]">
              <span className="text-[12px] text-[var(--muted)]">{label}</span>
              <span className="text-[18px] font-bold text-[var(--ink)]">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-[10px] border-b border-[var(--line)] px-[24px] py-[18px]">
          <h3 className="text-[14px] font-bold text-[var(--ink)]">Pets</h3>
          {client.pets.length === 0 && <p className="text-[13px] text-[var(--muted)]">No pets added yet.</p>}
          {client.pets.map((p) => {
            const Icon = PET_ICONS[p.kind.toLowerCase()] ?? PawPrint;
            return (
              <div key={p.name} className="flex gap-[12px]">
                <span className="flex size-[36px] shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icon className="size-[18px]" />
                </span>
                <div className="flex flex-col gap-[3px]">
                  <span className="text-[14px] font-semibold text-[var(--ink)]">{p.name}</span>
                  <span className="text-[12px] text-[var(--muted)]">{p.meta ?? p.kind}</span>
                  {p.notes && <span className="text-[12px] leading-[17px] text-[var(--ink)]">{p.notes}</span>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-[10px] px-[24px] py-[18px]">
          <h3 className="text-[14px] font-bold text-[var(--ink)]">Recent bookings</h3>
          {stats.bookings.length === 0 && <p className="text-[13px] text-[var(--muted)]">No bookings in Frankie yet.</p>}
          {stats.bookings.slice(0, 3).map((b) => {
            const units = daysBetween(b.start, b.end ?? b.start) + 1;
            const nights = /board|sitting/i.test(b.service) && units > 1 ? ` · ${units} nights` : "";
            return (
              <div key={b.id} className="flex items-center gap-[10px] py-[8px]">
                <div className="flex flex-1 flex-col gap-[2px]">
                  <span className="text-[13px] font-semibold text-[var(--ink)]">{dateRange(b.start, b.end)}</span>
                  <span className="text-[12px] text-[var(--muted)]">
                    {b.service}
                    {nights}
                  </span>
                </div>
                <span className="text-[13px] font-semibold text-[var(--ink)]">{money(net(b))}</span>
              </div>
            );
          })}
        </div>

      </div>
      <div className="border-t border-[var(--line)] px-[24px] py-[14px]">
        <Button variant="secondary" className="w-full px-[16px] py-[10px] font-semibold" onClick={onBook}>
          <CalendarPlus className="size-[16px]" />
          New booking for {firstName}
        </Button>
      </div>
    </SidePanel>
  );
}

function AddClientRail({ onClose, onAdded }: { onClose: () => void; onAdded: (c: Client) => void }) {
  const { platforms, clients, addClient, showToast } = useStore();
  const [name, setName] = useState("");
  const [petName, setPetName] = useState("");
  const [petKind, setPetKind] = useState("Dog");
  const [platformIds, setPlatformIds] = useState<string[]>([platforms[0]?.id ?? "private"]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  const save = () => {
    if (!name.trim()) return setError("Add the client's name.");
    if (clients.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) return setError("There's already a client with that name.");
    const c = addClient({
      name: name.trim(),
      pets: petName.trim() ? [{ name: petName.trim(), kind: petKind }] : [],
      platforms: platformIds,
      since: "Dec 2026",
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      address: address.trim() || undefined,
    });
    showToast({ message: `${c.name} added` });
    onAdded(c);
  };

  const text = (id: string, label: string, value: string, set: (v: string) => void, placeholder = "", type = "text") => (
    <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <label className={FIELD}>
        <input id={id} type={type} value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder} className={INPUT} />
      </label>
    </div>
  );

  return (
    <Rail
      title="New client"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" className="px-[16px] py-[10px]" onClick={onClose}>
            Cancel
          </Button>
          <Button className="px-[18px] py-[10px]" onClick={save}>
            Save client
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-[20px] p-[24px]">
        {text("cl-name", "Client name", name, setName, "e.g. Jordan Lee")}
        <div className="flex flex-col gap-[14px] sm:flex-row">
          {text("cl-pet", "Pet name", petName, setPetName, "e.g. Biscuit")}
          <div className="flex flex-col gap-[6px] sm:w-[140px]">
            <FieldLabel htmlFor="cl-kind">Kind</FieldLabel>
            <label className={FIELD}>
              <select id="cl-kind" value={petKind} onChange={(e) => setPetKind(e.target.value)} className={`${INPUT} appearance-none`}>
                {["Dog", "Cat", "Bird", "Rabbit", "Other"].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="flex flex-col gap-[8px]">
          <FieldLabel>Books through</FieldLabel>
          <div className="flex flex-wrap gap-[8px]">
            {platforms.map((p) => {
              const on = platformIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPlatformIds((ids) => (on ? ids.filter((x) => x !== p.id) : [...ids, p.id]))}
                  className={`flex items-center gap-[6px] rounded-[16px] px-[11px] py-[7px] text-[13px] font-semibold ${
                    on ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "border border-[var(--line)] text-[var(--ink)]"
                  }`}
                >
                  <PlatformDot id={p.id} />
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-[14px] sm:flex-row">
          {text("cl-phone", "Phone", phone, setPhone, "(415) 555-0100", "tel")}
          {text("cl-email", "Email", email, setEmail, "name@email.com", "email")}
        </div>
        {text("cl-address", "Address", address, setAddress, "Street, city")}
        {error && <p className="text-[13px] font-medium text-[var(--danger)]">{error}</p>}
      </div>
    </Rail>
  );
}
