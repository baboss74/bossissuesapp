import { listIssues } from "@/lib/sheets-data";
import DashboardTable from "./dashboard-table";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const issues = await listIssues();

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <a href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Back
        </a>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              All issues. Filter, sort, click a row for detail.
            </p>
          </div>
          <a
            href="/new"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700"
          >
            + New issue
          </a>
        </div>

        <DashboardTable issues={issues} />
      </div>
    </main>
  );
}
