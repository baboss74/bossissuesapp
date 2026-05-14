export default function NewIssue() {
  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-16">
      <div className="mx-auto max-w-2xl">
        <a href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Back
        </a>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900">
          New issue
        </h1>
        <p className="mt-2 text-zinc-600">
          Intake form goes here. Coming next: type-aware fields, photo upload,
          default-owner logic.
        </p>
        <div className="mt-8 rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
          Stub — not yet implemented.
        </div>
      </div>
    </main>
  );
}
