import { getIssue } from "@/lib/sheets-data";
import { extractFolderId, listIssuePhotos } from "@/lib/drive";
import { notFound } from "next/navigation";
import PhotoUploader from "./photo-uploader";
import IssueEditor from "./issue-editor";
import {
  getStatuses,
  getVendors,
  getPeople,
  getLocations,
  getClaimTypes,
} from "@/lib/sheets-data";

export const dynamic = "force-dynamic";

export default async function IssueDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const issue = await getIssue(id);
  if (!issue) notFound();

  const folderId = extractFolderId(issue.photosFolderUrl);
  const [photos, statuses, vendors, people, locations, claimTypes] = await Promise.all([
    folderId ? listIssuePhotos(folderId) : Promise.resolve([]),
    getStatuses(),
    getVendors(),
    getPeople(),
    getLocations(),
    getClaimTypes(),
  ]);

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <a href="/dashboard" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Dashboard
        </a>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <div className="text-sm text-zinc-500">Issue</div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
              {issue.claimId}
            </h1>
            <div className="mt-1 text-zinc-600">
              {issue.customer ?? "—"} · {issue.claimType ?? "—"}
            </div>
          </div>
          {issue.photosFolderUrl && (
            <a
              href={issue.photosFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Open Drive folder ↗
            </a>
          )}
        </div>

        <IssueEditor
          issue={issue}
          statuses={statuses.map((s) => s.name)}
          vendors={vendors.map((v) => v.name)}
          people={people.map((p) => p.name)}
          locations={locations}
          claimTypes={claimTypes}
        />

        {/* Photos */}
        <section className="mt-6 rounded-lg bg-white p-6 shadow-sm ring-1 ring-zinc-200">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold text-zinc-900">Photos</h2>
            <span className="text-xs text-zinc-500">{photos.length} file{photos.length === 1 ? "" : "s"}</span>
          </div>
          <div className="mt-3">
            <PhotoUploader claimId={issue.claimId} />
          </div>
          {photos.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">No photos yet.</p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((p) => (
                <a
                  key={p.id}
                  href={p.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-md border border-zinc-200 bg-zinc-50 hover:border-zinc-400"
                  title={p.name}
                >
                  {p.mimeType.startsWith("image/") && p.thumbnailLink ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={p.thumbnailLink.replace(/=s\d+$/, "=s400")}
                      alt={p.name}
                      className="aspect-square w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center text-3xl text-zinc-400">
                      {p.mimeType.includes("pdf") ? "📄" : "📎"}
                    </div>
                  )}
                  <div className="truncate px-2 py-1 text-[11px] text-zinc-600 group-hover:text-zinc-900">
                    {p.name}
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
