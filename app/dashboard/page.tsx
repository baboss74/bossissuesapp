export default function Dashboard() {
  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <a href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Back
        </a>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900">
          Dashboard
        </h1>
        <p className="mt-2 text-zinc-600">
          All open issues. Filter by type, owner, location, age.
        </p>
        <div className="mt-8 rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
          Stub — not yet implemented. Once the backing Sheet is connected, this
          will list all open issues.
        </div>
      </div>
    </main>
  );
}
