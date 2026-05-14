"use client";

import { useState, useRef } from "react";
import type { ClaimTypeRow, LocationRow } from "@/lib/sheets-data";

interface Props {
  installerName: string;
  installerSlug: string;
  claimTypes: ClaimTypeRow[];
  locations: LocationRow[];
}

export default function FieldForm({ installerName, installerSlug, claimTypes, locations }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ claimId: string } | null>(null);

  const [location, setLocation] = useState("");
  const [claimType, setClaimType] = useState("");
  const [customer, setCustomer] = useState("");
  const [notes, setNotes] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      // Step 1: create the issue
      const res = await fetch(`/api/field/${installerSlug}/issues`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location,
          claimType,
          customer: customer.trim(),
          notes: notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Submission failed");

      // Step 2: upload photos if any
      const files = fileInputRef.current?.files;
      if (files && files.length > 0) {
        const fd = new FormData();
        for (let i = 0; i < files.length; i++) fd.append("file", files[i]);
        const photoRes = await fetch(`/api/issues/${data.claimId}/photos`, {
          method: "POST",
          body: fd,
        });
        if (!photoRes.ok) {
          const pd = await photoRes.json();
          console.warn("Photo upload failed:", pd);
        }
      }

      setSubmitted({ claimId: data.claimId });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mt-8 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200 text-center">
        <div className="text-4xl">✓</div>
        <h2 className="mt-2 text-xl font-semibold text-zinc-900">Reported</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Issue <span className="font-mono">{submitted.claimId}</span> created.
          Brian and Ben have been notified.
        </p>
        <button
          onClick={() => {
            setSubmitted(null);
            setLocation("");
            setClaimType("");
            setCustomer("");
            setNotes("");
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          className="mt-6 w-full rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Report another
        </button>
      </div>
    );
  }

  const labelCls = "block text-sm font-medium text-zinc-700";
  const inputCls =
    "mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-lg bg-white p-5 shadow-sm ring-1 ring-zinc-200">
      <div>
        <label className={labelCls}>Location *</label>
        <select className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} required>
          <option value="">— pick —</option>
          {locations.map((l) => (
            <option key={l.code} value={l.code}>
              {l.code} — {l.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls}>What kind of issue? *</label>
        <select className={inputCls} value={claimType} onChange={(e) => setClaimType(e.target.value)} required>
          <option value="">— pick —</option>
          {claimTypes.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls}>Customer *</label>
        <input
          className={inputCls}
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="e.g. Smith"
          required
        />
      </div>

      <div>
        <label className={labelCls}>What happened?</label>
        <textarea
          className={inputCls}
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What's missing, what's wrong, anything specific…"
        />
      </div>

      <div>
        <label className={labelCls}>Photos (optional)</label>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          capture="environment"
          className="mt-1 block w-full text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-900 hover:file:bg-zinc-200"
        />
        <p className="mt-1 text-xs text-zinc-500">Tap to use camera or pick from gallery.</p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-zinc-900 px-4 py-3 text-base font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
      >
        {submitting ? "Sending…" : "Send report"}
      </button>

      <p className="text-center text-xs text-zinc-400">
        Reporting as <span className="font-medium">{installerName}</span>
      </p>
    </form>
  );
}
