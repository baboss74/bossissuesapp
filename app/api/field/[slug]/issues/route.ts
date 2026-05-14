import { NextRequest, NextResponse } from "next/server";
import {
  appendIssue,
  getInstallerBySlug,
  getNextClaimId,
} from "@/lib/sheets-data";
import { createIssueFolder } from "@/lib/drive";
import { getImmediateRecipients, sendEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const installer = await getInstallerBySlug(slug);
  if (!installer) {
    return NextResponse.json({ error: "Unknown installer" }, { status: 404 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { location, claimType, customer, notes } = body ?? {};
  const missing: string[] = [];
  if (!location) missing.push("location");
  if (!claimType) missing.push("claimType");
  if (!customer) missing.push("customer");
  if (missing.length) {
    return NextResponse.json(
      { error: `Missing: ${missing.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const claimId = await getNextClaimId();
    const folder = await createIssueFolder(claimId, customer);
    const today = new Date().toISOString().slice(0, 10);
    const annotated = `[FIELD REPORT FROM ${installer.name}] ${notes ?? ""}`.trim();

    await appendIssue({
      claimId,
      dateOpened: today,
      status: "New",
      location,
      customer,
      amountAtRisk: "",
      claimType,
      supplier: "",
      owner: "Brian", // default to Brian for installer reports
      photosFolderUrl: folder.webViewLink,
      notes: annotated,
    });

    // Send immediate alert email
    const recipients = getImmediateRecipients();
    if (recipients.length > 0) {
      const subject = `[FIELD REPORT] ${installer.name} — ${customer} — ${claimType}`;
      const text = [
        `Field report submitted from the Boss Issues installer app.`,
        ``,
        `Reporter: ${installer.name}`,
        `Claim ID: ${claimId}`,
        `Location: ${location}`,
        `Customer: ${customer}`,
        `Type: ${claimType}`,
        ``,
        `Notes:`,
        notes || "(none)",
        ``,
        `Photos folder: ${folder.webViewLink}`,
        `Issue page: ${process.env.PUBLIC_BASE_URL ?? ""}/issues/${claimId}`,
      ].join("\n");
      const result = await sendEmail({ to: recipients, subject, text });
      if (!result.ok) {
        console.warn(`Immediate alert not sent: ${result.reason}`);
      }
    }

    return NextResponse.json({ claimId, photosFolderUrl: folder.webViewLink });
  } catch (e) {
    console.error("Field report failed:", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Server error" },
      { status: 500 }
    );
  }
}
