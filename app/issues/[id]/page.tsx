import { getIssue } from "@/lib/sheets-data";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function IssueDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const issue = await getIssue(id);
  if (!issue) notFound();

  const fields: Array<[string, string | undefined]> = [
    ["Status", issue.status],
    ["Date opened", issue.dateOpened],
    ["Location", issue.location],
    ["Customer", issue.customer],
    ["Claim type", issue.claimType],
    ["Supplier", issue.supplier],
    ["$ at risk", issue.amountAtRisk],
    ["Owner", issue.owner],
    ["Date filed with vendor", issue.dateFiledWithVendor],
    ["Vendor claim #", issue.vendorClaimNumber],
    ["Materials received", `${issue.materialsReceivedDate ?? ""} ${issue.materialsAmount ?? ""}`.trim()],
    ["Labor received", `${issue.laborReceivedDate ?? ""} ${issue.laborAmount ?? ""}`.trim()],
  ];

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <a href="/dashboard" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Dashboard
        </a>
        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <div className="text-sm text-zinc-500">Issue</div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
              {issue.claimId}
            </h1>
          </div>
          {issue.photosFolderUrl && (
            <a
              href={issue.photosFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Open photos folder ↗
            </a>
          )}
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                {label}
              </dt>
              <dd className="mt-1 text-sm text-zinc-900">
                {value && value !== "" ? value : <span className="text-zinc-400">—</span>}
              </dd>
            </div>
          ))}
        </dl>

        {issue.notes && (
          <div className="mt-6 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Notes
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-900">{issue.notes}</p>
          </div>
        )}

        <p className="mt-6 text-xs text-zinc-400">
          Editing not yet implemented — for now, update fields directly in the Google Sheet.
        </p>
      </div>
    </main>
  );
}
