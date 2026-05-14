export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">
          Boss Issues
        </h1>
        <p className="mt-3 text-lg text-zinc-600">
          Vendor claims and internal job issues for Boss Carpet One.
        </p>

        <div className="mt-12 grid gap-3 sm:grid-cols-2">
          <a
            href="/new"
            className="rounded-lg border border-zinc-300 bg-white px-6 py-8 text-left shadow-sm hover:border-zinc-400 hover:shadow-md transition"
          >
            <div className="text-sm font-medium text-zinc-500">Report</div>
            <div className="mt-1 text-xl font-semibold text-zinc-900">
              New issue
            </div>
            <div className="mt-2 text-sm text-zinc-600">
              Open a claim, callback, or job problem.
            </div>
          </a>
          <a
            href="/dashboard"
            className="rounded-lg border border-zinc-300 bg-white px-6 py-8 text-left shadow-sm hover:border-zinc-400 hover:shadow-md transition"
          >
            <div className="text-sm font-medium text-zinc-500">Track</div>
            <div className="mt-1 text-xl font-semibold text-zinc-900">
              Dashboard
            </div>
            <div className="mt-2 text-sm text-zinc-600">
              All open issues, filter by type, owner, or age.
            </div>
          </a>
        </div>

        <p className="mt-12 text-xs text-zinc-400">
          v0.1 · scaffold · backend not yet connected
        </p>
      </div>
    </main>
  );
}
