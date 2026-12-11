"use client";

import {
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Plus,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import posthog from "posthog-js";
import { dateRange, money } from "@/lib/format";
import {
  FIELDS,
  TEMPLATE_CSV,
  cellText,
  guessMapping,
  parseDateCell,
  parseMoney,
  readTable,
  type FieldKey,
  type Table,
} from "@/lib/importer";
import { useStore } from "@/lib/store";
import type { NewBooking } from "@/lib/seed";
import { Button } from "@/components/ui";

type Step = "upload" | "map" | "review";

export function ImportFlow({ onDone, onAddManually }: { onDone: () => void; onAddManually: () => void }) {
  const [step, setStep] = useState<Step>("upload");
  const [table, setTable] = useState<Table | null>(null);
  const [fileName, setFileName] = useState("");
  const [mapping, setMapping] = useState<Record<FieldKey, number> | null>(null);
  const [rules, setRules] = useState<Record<string, string>>({});

  if (step === "upload" || !table || !mapping) {
    return (
      <UploadStep
        onAddManually={onAddManually}
        onTable={(t, name) => {
          setTable(t);
          setFileName(name);
          setMapping(guessMapping(t.headers));
          setRules({});
          setStep("map");
        }}
      />
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-[24px] px-4 py-5 md:px-[40px] md:py-[32px]">
      <Stepper step={step} />
      {step === "map" ? (
        <MapStep
          table={table}
          fileName={fileName}
          mapping={mapping}
          setMapping={setMapping}
          rules={rules}
          setRules={setRules}
          onBack={() => setStep("upload")}
          onNext={() => setStep("review")}
        />
      ) : (
        <ReviewStep table={table} mapping={mapping} rules={rules} onBack={() => setStep("map")} onDone={onDone} />
      )}
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const steps: { id: Step; label: string }[] = [
    { id: "upload", label: "Upload" },
    { id: "map", label: "Match columns" },
    { id: "review", label: "Review" },
  ];
  const at = steps.findIndex((s) => s.id === step);
  return (
    <ol className="flex items-center gap-[10px]">
      {steps.map((s, i) => (
        <li key={s.id} className="flex items-center gap-[10px]">
          {i > 0 && <span className="h-px w-[40px] bg-[var(--line)]" />}
          <span className="flex items-center gap-[8px]">
            <span
              className={`flex size-[22px] items-center justify-center rounded-full text-[12px] font-semibold ${
                i <= at ? "bg-[var(--accent)] text-white" : "bg-[var(--line)] text-[var(--muted)]"
              }`}
            >
              {i < at ? <Check className="size-[12px]" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`text-[13px] ${i === at ? "font-semibold text-[var(--ink)]" : i < at ? "font-medium text-[var(--ink)]" : "font-medium text-[var(--muted)]"}`}>
              {s.label}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function UploadStep({ onTable, onAddManually }: { onTable: (t: Table, name: string) => void; onAddManually: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (file?: File) => {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      onTable(await readTable(file), file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "We couldn't read that file.");
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const url = URL.createObjectURL(new Blob([TEMPLATE_CSV], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "frankie-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-8 md:px-[40px] md:py-[64px]">
      <div className="flex w-[640px] max-w-full flex-col gap-[28px]">
        <div className="flex flex-col gap-[8px]">
          <span className="text-[12px] font-semibold tracking-[1.2px] text-[var(--accent)]">GET STARTED</span>
          <h1 className="text-[30px] font-bold tracking-[-0.6px] text-[var(--ink)]">Bring all your bookings into one place</h1>
          <p className="text-[15px] leading-[23px] text-[var(--muted)]">
            Import a spreadsheet to load past bookings in one go, or add them one at a time.
          </p>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handle(e.dataTransfer.files[0]);
          }}
          className={`flex flex-col items-center gap-[14px] rounded-[14px] border-[1.5px] border-dashed px-[32px] py-[40px] ${
            dragging ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--field-border)] bg-[var(--surface)]"
          }`}
        >
          <span className="flex size-[52px] items-center justify-center rounded-[12px] bg-[var(--accent-soft)] text-[var(--accent)]">
            <FileSpreadsheet className="size-[24px]" />
          </span>
          <span className="text-[17px] font-semibold text-[var(--ink)]">Drop your Excel or CSV file here</span>
          <span className="text-[13px] text-[var(--muted)]">.xlsx or .csv · up to 5,000 rows</span>
          <Button className="px-[18px] py-[10px]" onClick={() => input.current?.click()} disabled={loading}>
            <Upload className="size-[16px]" />
            {loading ? "Reading…" : "Choose file"}
          </Button>
          <input
            ref={input}
            type="file"
            accept=".xlsx,.csv,text/csv"
            className="hidden"
            onChange={(e) => {
              handle(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {error && <p className="text-center text-[13px] font-medium text-[var(--danger)]">{error}</p>}
        </div>

        <div className="flex flex-col gap-[10px]">
          <span className="text-[13px] text-[var(--muted)]">
            Columns we&apos;ll look for — names don&apos;t need to match, you&apos;ll map them next
          </span>
          <div className="flex flex-wrap gap-[8px]">
            {FIELDS.filter((f) => f.key !== "service").map((f) => (
              <span key={f.key} className="rounded-[6px] bg-[var(--chip-neutral)] px-[10px] py-[5px] text-[12px] font-medium text-[var(--ink)]">
                {f.label}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-[24px] border-t border-[var(--line)] pt-[16px] text-[14px] font-semibold text-[var(--accent)]">
          <button type="button" onClick={onAddManually} className="flex items-center gap-[6px] hover:underline">
            <Plus className="size-[16px]" />
            Add a booking manually
          </button>
          <button type="button" onClick={downloadTemplate} className="flex items-center gap-[6px] hover:underline">
            <Download className="size-[16px]" />
            Download template (.csv)
          </button>
        </div>
      </div>
    </div>
  );
}

function MapStep({
  table,
  fileName,
  mapping,
  setMapping,
  rules,
  setRules,
  onBack,
  onNext,
}: {
  table: Table;
  fileName: string;
  mapping: Record<FieldKey, number>;
  setMapping: (m: Record<FieldKey, number>) => void;
  rules: Record<string, string>;
  setRules: (r: Record<string, string>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const { platforms } = useStore();
  const col = (k: FieldKey) => mapping[k];
  const samples = (i: number) => [...new Set(table.rows.map((r) => cellText(r[i])).filter(Boolean))].slice(0, 3).join(", ");

  const rawPlatforms = useMemo(() => {
    const i = mapping.platform;
    if (i < 0) return [];
    const counts = new Map<string, number>();
    table.rows.forEach((r) => {
      const v = cellText(r[i]);
      if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [table, mapping.platform]);

  const ruleFor = (raw: string) =>
    rules[raw] ?? platforms.find((p) => p.name.toLowerCase() === raw.toLowerCase())?.id ?? platforms.find((p) => p.id === "private")?.id ?? platforms[0]?.id ?? "";
  const unknown = rawPlatforms.some(([raw]) => !platforms.some((p) => p.name === raw));

  const matched = FIELDS.filter((f) => col(f.key) >= 0).length;
  const valid = col("client") >= 0 && col("date") >= 0 && (col("price") >= 0 || col("net") >= 0);

  return (
    <>
      <div className="flex flex-col gap-[4px]">
        <h1 className="text-[26px] font-bold tracking-[-0.5px] text-[var(--ink)]">Match your columns</h1>
        <p className="text-[14px] text-[var(--muted)]">
          {fileName} · {table.rows.length} rows
        </p>
      </div>

      <div className="flex flex-col gap-[24px] xl:flex-row xl:items-start">
        <section className="min-w-0 flex-1 overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--surface)]">
          <div className="hidden border-b border-[var(--line)] bg-[var(--table-head)] px-[20px] py-[12px] text-[12px] font-semibold text-[var(--muted)] md:flex">
            <span className="w-[200px]">Frankie field</span>
            <span className="w-[260px]">Column in your file</span>
            <span className="flex-1">Sample values</span>
          </div>
          {FIELDS.map((f) => {
            const i = col(f.key);
            const missing = i < 0;
            return (
              <div key={f.key} className="flex flex-col gap-[8px] border-b border-[var(--line)] px-[16px] py-[12px] last:border-b-0 md:flex-row md:items-center md:gap-0 md:px-[20px]">
                <span className="text-[14px] font-semibold text-[var(--ink)] md:w-[200px] md:shrink-0">{f.label}</span>
                <div className="md:w-[260px] md:shrink-0 md:pr-[24px]">
                  <label
                    className={`relative flex items-center rounded-[8px] border border-[var(--field-border)] text-[14px] ${
                      missing ? "bg-[var(--field-disabled)] text-[var(--muted)]" : "bg-[var(--surface)] text-[var(--ink)]"
                    }`}
                  >
                    <select
                      aria-label={`Column for ${f.label}`}
                      value={i}
                      onChange={(e) => setMapping({ ...mapping, [f.key]: Number(e.target.value) })}
                      className="w-full appearance-none bg-transparent py-[8px] pr-[32px] pl-[12px] outline-none"
                    >
                      <option value={-1}>Not in file</option>
                      {table.headers.map((h, idx) => (
                        <option key={idx} value={idx}>
                          {h}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-[12px] size-[15px] text-[var(--muted)]" />
                  </label>
                </div>
                <span className="flex min-w-0 flex-1 items-center gap-[8px] text-[13px] text-[var(--muted)]">
                  {f.key === "platform" && !missing && unknown && <TriangleAlert className="size-[15px] shrink-0 text-[var(--warning)]" />}
                  {f.key === "fee" && missing && <Calculator className="size-[15px] shrink-0" />}
                  <span className="truncate">
                    {missing
                      ? f.key === "fee"
                        ? `Calculated: ${platforms.map((p) => `${p.name} ${p.fee}%`).join(", ")}`
                        : f.key === "net"
                          ? "Calculated from price and fee"
                          : "—"
                      : samples(i)}
                  </span>
                </span>
              </div>
            );
          })}
        </section>

        {rawPlatforms.length > 0 && (
          <aside className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-[20px] xl:w-[340px] xl:shrink-0">
            <h2 className="text-[15px] font-semibold text-[var(--ink)]">Match platform values</h2>
            <p className="text-[13px] leading-[19px] text-[var(--muted)]">
              We found {rawPlatforms.length} different value{rawPlatforms.length === 1 ? "" : "s"} in “{table.headers[mapping.platform]}”. Tell us which platform each one means.
            </p>
            {rawPlatforms.map(([raw, count]) => {
              const value = ruleFor(raw);
              return (
                <div key={raw} className="flex items-center gap-[10px]">
                  <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="truncate text-[14px] font-medium text-[var(--ink)]">“{raw}”</span>
                    <span className="text-[12px] text-[var(--muted)]">
                      {count} row{count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <ArrowRight className="size-[15px] shrink-0 text-[var(--muted)]" />
                  <label className="relative flex w-[130px] items-center gap-[6px] rounded-[8px] border border-[var(--field-border)] py-[7px] pl-[10px] text-[13px] font-medium">
                    <select
                      aria-label={`Platform for ${raw}`}
                      value={value}
                      onChange={(e) => setRules({ ...rules, [raw]: e.target.value })}
                      className="w-full appearance-none bg-transparent pr-[26px] outline-none"
                    >
                      {platforms.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-[8px] size-[14px] text-[var(--muted)]" />
                  </label>
                </div>
              );
            })}
          </aside>
        )}
      </div>

      <div className="flex-1" />
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <span className="text-[13px] text-[var(--muted)]">
          {valid
            ? `${matched} of ${FIELDS.length} fields matched${col("fee") < 0 ? " · fee will be calculated from platform rates" : ""}`
            : "Match at least Client name, Date of service and a price or net column to continue"}
        </span>
        <div className="flex gap-[10px]">
          <Button variant="secondary" className="px-[16px] py-[10px]" onClick={onBack}>
            Back
          </Button>
          <Button
            className="px-[18px] py-[10px]"
            disabled={!valid}
            onClick={() => {
              setRules(Object.fromEntries(rawPlatforms.map(([raw]) => [raw, ruleFor(raw)])));
              onNext();
            }}
          >
            Review {table.rows.length} bookings
          </Button>
        </div>
      </div>
    </>
  );
}

function ReviewStep({
  table,
  mapping,
  rules,
  onBack,
  onDone,
}: {
  table: Table;
  mapping: Record<FieldKey, number>;
  rules: Record<string, string>;
  onBack: () => void;
  onDone: () => void;
}) {
  const { platforms, clients, addBookings, addClient, showToast } = useStore();

  const { bookings, skipped } = useMemo(() => {
    const out: (Omit<NewBooking, "clientId"> & { client: string })[] = [];
    let skip = 0;
    const get = (r: (typeof table.rows)[number], k: FieldKey) => (mapping[k] >= 0 ? r[mapping[k]] : undefined);
    for (const r of table.rows) {
      const client = cellText(get(r, "client"));
      const date = parseDateCell(get(r, "date"));
      if (!client || !date) {
        skip++;
        continue;
      }
      const raw = cellText(get(r, "platform"));
      const platformId = raw ? (rules[raw] ?? "private") : (platforms.find((p) => p.id === "private")?.id ?? platforms[0]?.id ?? "private");
      const platform = platforms.find((p) => p.id === platformId);
      let price = parseMoney(get(r, "price"));
      const feeAmt = parseMoney(get(r, "fee"));
      const netAmt = parseMoney(get(r, "net"));
      let feePct = platform?.fee ?? 0;
      if (price !== null && feeAmt !== null && price > 0) feePct = (Math.abs(feeAmt) / price) * 100;
      else if (price !== null && netAmt !== null && price > 0 && mapping.fee < 0) feePct = ((price - netAmt) / price) * 100;
      if (price === null && netAmt !== null) price = feePct >= 100 ? netAmt : netAmt / (1 - feePct / 100);
      if (price === null) {
        skip++;
        continue;
      }
      out.push({
        client,
        pet: cellText(get(r, "pet")) || "—",
        platform: platformId,
        service: cellText(get(r, "service")) || "Imported booking",
        price: Math.round(price * 100) / 100,
        feePct: Math.round(feePct * 100) / 100,
        ...date,
      });
    }
    return { bookings: out, skipped: skip };
  }, [table, mapping, rules, platforms]);

  const totalNet = bookings.reduce((s, b) => s + b.price * (1 - b.feePct / 100), 0);
  const key = (name: string) => name.trim().toLowerCase();
  const newClients = [...new Map(bookings.map((b) => [key(b.client), b.client])).entries()]
    .filter(([k]) => !clients.some((c) => key(c.name) === k))
    .map(([, name]) => name);

  const importAll = () => {
    // Link each booking to a client record: existing ones by name, new names get a new client.
    const ids = new Map(clients.map((c) => [key(c.name), c.id]));
    newClients.forEach((name) => {
      const first = bookings.find((b) => key(b.client) === key(name))!;
      const [petName, kind = "Pet"] = first.pet.split("·").map((s) => s.trim());
      const c = addClient({ name, pets: first.pet === "—" ? [] : [{ name: petName!, kind }], platforms: [first.platform], since: "Dec 2026" });
      ids.set(key(name), c.id);
    });
    addBookings(bookings.map(({ client, ...b }) => ({ ...b, clientId: ids.get(key(client))! })));
    posthog.capture("bookings_imported", {
      booking_count: bookings.length,
      new_client_count: newClients.length,
      skipped_row_count: skipped,
      total_net: Math.round(totalNet * 100) / 100,
    });
    showToast({ message: `Imported ${bookings.length} bookings` });
    onDone();
  };

  return (
    <>
      <div className="flex flex-col gap-[4px]">
        <h1 className="text-[26px] font-bold tracking-[-0.5px] text-[var(--ink)]">Review your import</h1>
        <p className="text-[14px] text-[var(--muted)]">
          {bookings.length} bookings · {money(totalNet)} net
          {newClients.length > 0 && ` · ${newClients.length} new client${newClients.length === 1 ? "" : "s"}`}
          {skipped > 0 && ` · ${skipped} row${skipped === 1 ? "" : "s"} skipped (missing client, date or price)`}
        </p>
      </div>
      <section className="overflow-x-auto rounded-[12px] border border-[var(--line)] bg-[var(--surface)]">
        <table className="w-full min-w-[720px] text-[14px] text-[var(--ink)]">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--table-head)] text-left text-[12px] font-semibold text-[var(--muted)]">
              <th className="px-[20px] py-[12px] font-semibold">Date of service</th>
              <th className="px-[8px] font-semibold">Client</th>
              <th className="px-[8px] font-semibold">Pet</th>
              <th className="px-[8px] font-semibold">Platform</th>
              <th className="px-[8px] text-right font-semibold">Service price</th>
              <th className="px-[20px] text-right font-semibold">Net profit</th>
            </tr>
          </thead>
          <tbody>
            {bookings.slice(0, 10).map((b, i) => (
              <tr key={i} className="border-b border-[var(--line)] last:border-b-0">
                <td className="px-[20px] py-[12px]">{dateRange(b.start, b.end)}</td>
                <td className="px-[8px] font-semibold">{b.client}</td>
                <td className="px-[8px]">{b.pet}</td>
                <td className="px-[8px]">
                  <span className="flex items-center gap-[6px]">
                    {platforms.find((p) => p.id === b.platform)?.name}
                  </span>
                </td>
                <td className="px-[8px] text-right">{money(b.price)}</td>
                <td className="px-[20px] text-right font-semibold">{money(b.price * (1 - b.feePct / 100))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length > 10 && (
          <p className="border-t border-[var(--line)] px-[20px] py-[12px] text-[13px] text-[var(--muted)]">
            And {bookings.length - 10} more
          </p>
        )}
      </section>
      <div className="flex-1" />
      <div className="flex justify-end gap-[10px]">
        <Button variant="secondary" className="px-[16px] py-[10px]" onClick={onBack}>
          Back
        </Button>
        <Button className="px-[18px] py-[10px]" disabled={bookings.length === 0} onClick={importAll}>
          Import {bookings.length} bookings
        </Button>
      </div>
    </>
  );
}
