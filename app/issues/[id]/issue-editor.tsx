"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ClaimTypeRow, LocationRow } from "@/lib/sheets-data";

interface IssueData {
  claimId: string;
  dateOpened?: string;
  status?: string;
  location?: string;
  customer?: string;
  amountAtRisk?: string;
  claimType?: string;
  supplier?: string;
  dateFiledWithVendor?: string;
  vendorClaimNumber?: string;
  materialsReceivedDate?: string;
  materialsAmount?: string;
  laborReceivedDate?: string;
  laborAmount?: string;
  owner?: string;
  notes?: string;
}

interface Props {
  issue: IssueData;
  statuses: string[];
  vendors: string[];
  people: string[];
  locations: LocationRow[];
  claimTypes: ClaimTypeRow[];
}

const labelCls = "text-xs font-medium uppercase tracking-wide text-zinc-500";
const inputCls =
  "mt-1 block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500";

export default function IssueEditor({ issue, statuses, vendors, people, locations, claimTypes }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state mirrors the issue
  const [form, setForm] = useState({
    status: issue.status ?? "",
    location: issue.location ?? "",
    customer: issue.customer ?? "",
    amountAtRisk: issue.amountAtRisk ?? "",
    claimType: issue.claimType ?? "",
    supplier: issue.supplier ?? "",
    dateFiledWithVendor: issue.dateFiledWithVendor ?? "",
    vendorClaimNumber: issue.vendorClaimNumber ?? "",
    materialsReceivedDate: issue.materialsReceivedDate ?? "",
    materialsAmount: issue.materialsAmount ?? "",
    laborReceivedDate: issue.laborReceivedDate ?? "",
    laborAmount: issue.laborAmount ?? "",
    owner: issue.owner ?? "",
    notes: issue.notes ?? "",
  });

  function update<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        amountAtRisk: form.amountAtRisk === "" ? "" : Number(form.amountAtRisk),
        materialsAmount: form.materialsAmount === "" ? "" : Number(form.materialsAmount),
        laborAmount: form.laborAmount === "" ? "" : Number(form.laborAmount),
      };
      const res = await fetch(`/api/issues/${issue.claimId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      setEditing(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  function cancel() {
    // Reset to current issue values
    setForm({
      status: issue.status ?? "",
      location: issue.location ?? "",
      customer: issue.customer ?? "",
      amountAtRisk: issue.amountAtRisk ?? "",
      claimType: issue.claimType ?? "",
      supplier: issue.supplier ?? "",
      dateFiledWithVendor: issue.dateFiledWithVendor ?? "",
      vendorClaimNumber: issue.vendorClaimNumber ?? "",
      materialsReceivedDate: issue.materialsReceivedDate ?? "",
      materialsAmount: issue.materialsAmount ?? "",
      laborReceivedDate: issue.laborReceivedDate ?? "",
      laborAmount: issue.laborAmount ?? "",
      owner: issue.owner ?? "",
      notes: issue.notes ?? "",
    });
    setEditing(false);
    setError(null);
  }

  if (!editing) {
    // VIEW mode
    const fields: Array<[string, string | undefined]> = [
      ["Status", issue.status],
      ["Date opened", issue.dateOpened],
      ["Location", issue.location],
      ["Customer", issue.customer],
      ["Claim type", issue.claimType],
      ["Supplier", issue.supplier],
      ["$ at risk", fmt$(issue.amountAtRisk)],
      ["Owner", issue.owner],
      ["Date filed with vendor", issue.dateFiledWithVendor],
      ["Vendor claim #", issue.vendorClaimNumber],
      ["Materials received", combineDateAmount(issue.materialsReceivedDate, issue.materialsAmount)],
      ["Labor received", combineDateAmount(issue.laborReceivedDate, issue.laborAmount)],
    ];
    return (
      <>
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setEditing(true)}
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700"
          >
            Edit
          </button>
        </div>
        <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-4 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className={labelCls}>{label}</dt>
              <dd className="mt-1 text-sm text-zinc-900">
                {value && value !== "" ? value : <span className="text-zinc-400">—</span>}
              </dd>
            </div>
          ))}
        </dl>
        {issue.notes && (
          <div className="mt-4 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <div className={labelCls}>Notes</div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-900">{issue.notes}</p>
          </div>
        )}
      </>
    );
  }

  // EDIT mode
  return (
    <div className="mt-6 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Status">
          <select className={inputCls} value={form.status} onChange={(e) => update("status", e.target.value)}>
            <option value="">— select —</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Location">
          <select className={inputCls} value={form.location} onChange={(e) => update("location", e.target.value)}>
            <option value="">— select —</option>
            {locations.map((l) => <option key={l.code} value={l.code}>{l.code} — {l.name}</option>)}
          </select>
        </Field>
        <Field label="Customer">
          <input className={inputCls} value={form.customer} onChange={(e) => update("customer", e.target.value)} />
        </Field>
        <Field label="Claim type">
          <select className={inputCls} value={form.claimType} onChange={(e) => update("claimType", e.target.value)}>
            <option value="">— select —</option>
            {claimTypes.map((t) => <option key={t.name} value={t.name}>{t.name}</option>)}
          </select>
        </Field>
        <Field label="Supplier">
          <select className={inputCls} value={form.supplier} onChange={(e) => update("supplier", e.target.value)}>
            <option value="">— none —</option>
            {vendors.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </Field>
        <Field label="$ at risk">
          <input className={inputCls} type="number" step="0.01" value={form.amountAtRisk} onChange={(e) => update("amountAtRisk", e.target.value)} />
        </Field>
        <Field label="Owner">
          <select className={inputCls} value={form.owner} onChange={(e) => update("owner", e.target.value)}>
            <option value="">— select —</option>
            {people.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Date filed with vendor">
          <input className={inputCls} type="date" value={form.dateFiledWithVendor} onChange={(e) => update("dateFiledWithVendor", e.target.value)} />
        </Field>
        <Field label="Vendor claim #">
          <input className={inputCls} value={form.vendorClaimNumber} onChange={(e) => update("vendorClaimNumber", e.target.value)} />
        </Field>
        <div /> {/* spacer */}

        <Field label="Materials received date">
          <input className={inputCls} type="date" value={form.materialsReceivedDate} onChange={(e) => update("materialsReceivedDate", e.target.value)} />
        </Field>
        <Field label="Materials $">
          <input className={inputCls} type="number" step="0.01" value={form.materialsAmount} onChange={(e) => update("materialsAmount", e.target.value)} />
        </Field>
        <Field label="Labor received date">
          <input className={inputCls} type="date" value={form.laborReceivedDate} onChange={(e) => update("laborReceivedDate", e.target.value)} />
        </Field>
        <Field label="Labor $">
          <input className={inputCls} type="number" step="0.01" value={form.laborAmount} onChange={(e) => update("laborAmount", e.target.value)} />
        </Field>

        <div className="sm:col-span-2">
          <label className={labelCls}>Notes</label>
          <textarea
            className={inputCls}
            rows={5}
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <button
          onClick={cancel}
          disabled={saving}
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={save}
          disabled={saving}
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function fmt$(value?: string): string | undefined {
  if (!value) return undefined;
  const n = Number(value);
  if (isNaN(n)) return value;
  return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function combineDateAmount(date?: string, amount?: string): string | undefined {
  const parts = [];
  if (date) parts.push(date);
  if (amount && Number(amount) > 0) parts.push(`$${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  return parts.length ? parts.join(" — ") : undefined;
}
