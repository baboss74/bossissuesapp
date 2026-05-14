import {
  getVendors,
  getClaimTypes,
  getPeople,
  getLocations,
} from "@/lib/sheets-data";
import IntakeForm from "./intake-form";

export const dynamic = "force-dynamic";

export default async function NewIssuePage() {
  const [vendors, claimTypes, people, locations] = await Promise.all([
    getVendors(),
    getClaimTypes(),
    getPeople(),
    getLocations(),
  ]);

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <a href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Back
        </a>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900">
          New issue
        </h1>
        <p className="mt-2 text-zinc-600">
          Quick intake. Photos and stage details can be added on the next
          screen.
        </p>

        <IntakeForm
          vendors={vendors.map((v) => v.name)}
          claimTypes={claimTypes}
          people={people.map((p) => p.name)}
          locations={locations}
        />
      </div>
    </main>
  );
}
