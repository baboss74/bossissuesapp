"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ClaimTypeRow, LocationRow } from "@/lib/sheets-data";

interface Props {
  vendors: string[];
  claimTypes: ClaimTypeRow[];
  people: string[];
  locations: LocationRow[];
}

export default function IntakeForm({ vendors, claimTypes, people, locations }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [location, setLocation] = useState("");
  const [claimType, setClaimType] = useState("");
  const [customer, setCustomer] = useState("");
  const [supplier, setSupplier] = useState("");
  const [amount, setAmount] = useState("");
  const [owner, setOwner] = useState("");
  const [notes, setNotes] = useState("");

  // Type-aware: hide supplier field for Internal claim types
  const selectedType = useMemo(
    () => claimTypes.find((t) => t.name === claimType),
    [claimType, claimTypes]
  );
  const isInternal = selectedType?.category === "Internal";
  const showSupplier = !isInternal && !!claimType;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location,
          claimType,
          customer: customer.trim(),
          supplier: showSupplier ? supplier : "",
          amountAtRisk: amount,
          owner,
          notes: notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Submission failed");
      }
      router.push(`/issues/${data.claimId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  const labelCls = "block text-sm font-medium text-zinc-700";
  const inputCls =
    "mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200">
      <div>
        <label className={labelCls}>Location *</label>
        <select className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} required>
          <option value="">— select —</option>
          {locations.map((l) => (
            <option key={l.code} value={l.code}>
              {l.code} — {l.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls}>Claim type *</label>
        <select className={inputCls} value={claimType} onChange={(e) => setClaimType(e.target.value)} required>
          <option value="">— select —</option>
          {claimTypes.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name}
              {t.category !== "Standard" ? ` (${t.category})` : ""}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls}>Customer name *</label>
        <input
          className={inputCls}
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="e.g. Nelson"
          required
        />
      </div>

      {showSupplier && (
        <div>
          <label className={labelCls}>Supplier</label>
          <select className={inputCls} value={supplier} onChange={(e) => setSupplier(e.target.value)}>
            <option value="">— select —</option>
            {vendors.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className={labelCls}>$ at risk (optional)</label>
        <input
          className={inputCls}
          type="number"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 1018.38"
        />
      </div>

      <div>
        <label className={labelCls}>Owner *</label>
        <select className={inputCls} value={owner} onChange={(e) => setOwner(e.target.value)} required>
          <option value="">— select —</option>
          {people.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls}>Notes</label>
        <textarea
          className={inputCls}
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What happened, vendor claim number if known, etc."
        />
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <a href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          Cancel
        </a>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700 disabled:opacity-50"
        >
          {submitting ? "Creating…" : "Create issue"}
        </button>
      </div>
    </form>
  );
}
