import { notFound } from "next/navigation";
import {
  getInstallerBySlug,
  getClaimTypes,
  getLocations,
} from "@/lib/sheets-data";
import FieldForm from "./field-form";

export const dynamic = "force-dynamic";

export default async function FieldPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const installer = await getInstallerBySlug(slug);
  if (!installer) notFound();

  // Limit the type dropdown to the things installers actually report.
  // (They can still pick "Other" for anything that doesn't fit.)
  const allTypes = await getClaimTypes();
  const fieldTypes = allTypes.filter((t) =>
    ["Internal", "Other"].includes(t.category) ||
    t.name === "Customer Complaint" ||
    t.name === "Damaged in Transit"
  );

  const locations = await getLocations();

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8">
      <div className="mx-auto max-w-md">
        <div className="text-center">
          <div className="inline-block rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium uppercase tracking-wide text-white">
            Field report
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-zinc-900">
            Hi, {installer.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Tell us about an issue on a job. Brian and Ben get notified
            immediately.
          </p>
        </div>

        <FieldForm
          installerName={installer.name}
          installerSlug={installer.slug}
          claimTypes={fieldTypes}
          locations={locations}
        />
      </div>
    </main>
  );
}
