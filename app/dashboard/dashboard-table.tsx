"use client";

import { useMemo, useState } from "react";

interface IssueRow {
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
  photosFolderUrl?: string;
  notes?: string;
}

const CLOSED_STATUSES = new Set([
  "Closed-Full",
  "Closed-Partial",
  "Denied",
]);

function daysAgo(dateStr?: string): number | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  const ms = Date.now() - d.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function statusBadgeClass(status?: string): string {
  if (!status) return "bg-zinc-100 text-zinc-700";
  if (CLOSED_STATUSES.has(status)) {
    if (status === "Denied") return "bg-red-100 text-red-800";
    return "bg-green-100 text-green-800";
  }
  if (status === "New") return "bg-blue-100 text-blue-800";
  if (status === "On Hold") return "bg-zinc-200 text-zinc-700";
  if (status === "Customer Resolution") return "bg-orange-100 text-orange-800";
  return "bg-yellow-100 text-yellow-800"; // Filed with Vendor, Awaiting Credit
}

function rowFlags(issue: IssueRow): { vendorOverdue: boolean; customerOverdue: boolean } {
  const vendorAge = daysAgo(issue.dateFiledWithVendor);
  const vendorOverdue =
    (issue.status === "Filed with Vendor" || issue.status === "Awaiting Credit") &&
    vendorAge !== null &&
    vendorAge > 30;
  const customerAge = daysAgo(issue.dateOpened);
  const customerOverdue =
    issue.status === "Customer Resolution" &&
    customerAge !== null &&
    customerAge > 7;
  return { vendorOverdue, customerOverdue };
}

interface Props {
  issues: IssueRow[];
}

export default function DashboardTable({ issues }: Props) {
  const [hideClosed, setHideClosed] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");

  const uniqueStatuses = useMemo(
    () => Array.from(new Set(issues.map((i) => i.status).filter(Boolean))) as string[],
    [issues]
  );
  const uniqueLocations = useMemo(
    () => Array.from(new Set(issues.map((i) => i.location).filter(Boolean))) as string[],
    [issues]
  );
  const uniqueOwners = useMemo(
    () => Array.from(new Set(issues.map((i) => i.owner).filter(Boolean))) as string[],
    [issues]
  );
  const uniqueTypes = useMemo(
    () => Array.from(new Set(issues.map((i) => i.claimType).filter(Boolean))) as string[],
    [issues]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((i) => {
      if (hideClosed && i.status && CLOSED_STATUSES.has(i.status)) return false;
      if (statusFilter && i.status !== statusFilter) return false;
      if (locationFilter && i.location !== locationFilter) return false;
      if (ownerFilter && i.owner !== ownerFilter) return false;
      if (typeFilter && i.claimType !== typeFilter) return false;
      if (q && !(i.customer ?? "").toLowerCase().includes(q) && !(i.claimId ?? "").toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [issues, hideClosed, statusFilter, locationFilter, ownerFilter, typeFilter, search]);

  const totalAtRisk = filtered.reduce((sum, i) => {
    const n = Number(i.amountAtRisk);
    return sum + (isNaN(n) ? 0 : n);
  }, 0);

  const vendorOverdueCount = filtered.filter((i) => rowFlags(i).vendorOverdue).length;
  const customerOverdueCount = filtered.filter((i) => rowFlags(i).customerOverdue).length;

  const selectCls =
    "rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500";

  return (
    <div className="mt-8 space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white p-3 shadow-sm ring-1 ring-zinc-200">
        <input
          type="text"
          placeholder="Search customer or claim ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${selectCls} flex-1 min-w-[180px]`}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls}>
          <option value="">All statuses</option>
          {uniqueStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className={selectCls}>
          <option value="">All locations</option>
          {uniqueLocations.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className={selectCls}>
          <option value="">All owners</option>
          {uniqueOwners.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={selectCls}>
          <option value="">All types</option>
          {uniqueTypes.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <label className="flex items-center gap-1.5 text-sm text-zinc-700">
          <input type="checkbox" checked={hideClosed} onChange={(e) => setHideClosed(e.target.checked)} />
          Hide closed
        </label>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard label="Showing" value={String(filtered.length)} />
        <SummaryCard label="$ at risk" value={totalAtRisk > 0 ? `$${totalAtRisk.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"} />
        <SummaryCard label="Credits overdue" value={String(vendorOverdueCount)} tone={vendorOverdueCount > 0 ? "red" : undefined} />
        <SummaryCard label="Customers waiting" value={String(customerOverdueCount)} tone={customerOverdueCount > 0 ? "orange" : undefined} />
      </div>

      {/* Table (desktop) / Cards (mobile) */}
      <div className="hidden sm:block overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-zinc-200">
        <table className="min-w-full divide-y divide-zinc-200">
          <thead className="bg-zinc-50">
            <tr>
              <Th>ID</Th>
              <Th>Opened</Th>
              <Th>Status</Th>
              <Th>Loc</Th>
              <Th>Customer</Th>
              <Th>Type</Th>
              <Th>Supplier</Th>
              <Th right>$ at risk</Th>
              <Th>Owner</Th>
              <Th>Age</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-8 text-center text-sm text-zinc-500">
                  No issues match the current filters.
                </td>
              </tr>
            )}
            {filtered.map((issue) => {
              const flags = rowFlags(issue);
              const age = daysAgo(issue.dateOpened);
              return (
                <tr
                  key={issue.claimId}
                  className="cursor-pointer hover:bg-zinc-50"
                  onClick={() => (window.location.href = `/issues/${issue.claimId}`)}
                >
                  <Td className="font-mono text-xs">{issue.claimId}</Td>
                  <Td>{issue.dateOpened ?? "—"}</Td>
                  <Td>
                    <span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${statusBadgeClass(issue.status)}`}>
                      {issue.status ?? "—"}
                    </span>
                    {flags.vendorOverdue && (
                      <span className="ml-1 inline-flex rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-800">
                        OVERDUE
                      </span>
                    )}
                    {flags.customerOverdue && (
                      <span className="ml-1 inline-flex rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-orange-800">
                        WAITING
                      </span>
                    )}
                  </Td>
                  <Td>{issue.location ?? "—"}</Td>
                  <Td className="font-medium">{issue.customer ?? "—"}</Td>
                  <Td className="text-xs">{issue.claimType ?? "—"}</Td>
                  <Td>{issue.supplier || "—"}</Td>
                  <Td right>
                    {issue.amountAtRisk && Number(issue.amountAtRisk) > 0
                      ? `$${Number(issue.amountAtRisk).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : "—"}
                  </Td>
                  <Td>{issue.owner ?? "—"}</Td>
                  <Td className="text-xs text-zinc-500">{age !== null ? `${age}d` : "—"}</Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Cards (mobile) */}
      <div className="sm:hidden space-y-2">
        {filtered.length === 0 && (
          <div className="rounded-lg bg-white p-6 text-center text-sm text-zinc-500 ring-1 ring-zinc-200">
            No issues match the current filters.
          </div>
        )}
        {filtered.map((issue) => {
          const flags = rowFlags(issue);
          const age = daysAgo(issue.dateOpened);
          return (
            <a
              key={issue.claimId}
              href={`/issues/${issue.claimId}`}
              className="block rounded-lg bg-white p-4 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50"
            >
              <div className="flex items-center justify-between">
                <div className="font-medium text-zinc-900">{issue.customer ?? "—"}</div>
                <div className="font-mono text-xs text-zinc-500">{issue.claimId}</div>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${statusBadgeClass(issue.status)}`}>
                  {issue.status ?? "—"}
                </span>
                {flags.vendorOverdue && <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-800">OVERDUE</span>}
                {flags.customerOverdue && <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-orange-800">WAITING</span>}
              </div>
              <div className="mt-2 text-xs text-zinc-600">
                {issue.claimType ?? "—"} · {issue.location ?? "—"} · {age !== null ? `${age}d` : "—"}
                {issue.amountAtRisk && Number(issue.amountAtRisk) > 0 ? ` · $${Number(issue.amountAtRisk).toLocaleString()}` : ""}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th className={`px-3 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-600 ${right ? "text-right" : "text-left"}`}>
      {children}
    </th>
  );
}

function Td({
  children,
  right,
  className = "",
}: {
  children: React.ReactNode;
  right?: boolean;
  className?: string;
}) {
  return (
    <td className={`px-3 py-2 text-sm text-zinc-900 ${right ? "text-right" : ""} ${className}`}>
      {children}
    </td>
  );
}

function SummaryCard({ label, value, tone }: { label: string; value: string; tone?: "red" | "orange" }) {
  const toneCls =
    tone === "red"
      ? "ring-red-200 bg-red-50"
      : tone === "orange"
      ? "ring-orange-200 bg-orange-50"
      : "ring-zinc-200 bg-white";
  return (
    <div className={`rounded-lg p-3 shadow-sm ring-1 ${toneCls}`}>
      <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-0.5 text-xl font-semibold text-zinc-900">{value}</div>
    </div>
  );
}
