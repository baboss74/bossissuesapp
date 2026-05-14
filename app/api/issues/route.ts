import { NextRequest, NextResponse } from "next/server";
import { appendIssue, getNextClaimId } from "@/lib/sheets-data";
import { createIssueFolder } from "@/lib/drive";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const {
    location,
    customer,
    claimType,
    supplier,
    amountAtRisk,
    notes,
    owner,
  } = body ?? {};

  // Minimum required fields
  const missing: string[] = [];
  if (!location) missing.push("location");
  if (!customer) missing.push("customer");
  if (!claimType) missing.push("claimType");
  if (!owner) missing.push("owner");
  if (missing.length) {
    return NextResponse.json(
      { error: `Missing required fields: ${missing.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const claimId = await getNextClaimId();
    const folder = await createIssueFolder(claimId, customer);
    const today = new Date().toISOString().slice(0, 10);

    await appendIssue({
      claimId,
      dateOpened: today,
      status: "New",
      location,
      customer,
      amountAtRisk:
        amountAtRisk === "" || amountAtRisk == null
          ? ""
          : Number(amountAtRisk),
      claimType,
      supplier: supplier ?? "",
      owner,
      photosFolderUrl: folder.webViewLink,
      notes: notes ?? "",
    });

    return NextResponse.json({
      claimId,
      photosFolderUrl: folder.webViewLink,
    });
  } catch (err) {
    console.error("Error creating issue:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
