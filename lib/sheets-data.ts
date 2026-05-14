import { getSheetsClient, SPREADSHEET } from "./sheets";

const SHEETS_ID = process.env.SHEETS_SPREADSHEET_ID!;

function toBool(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.toUpperCase() === "TRUE";
  return false;
}

async function readRows(tab: string): Promise<string[][]> {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEETS_ID,
    range: `${tab}!A2:Z`,
  });
  return (res.data.values ?? []) as string[][];
}

export type VendorRow = { name: string; active: boolean; notes: string };
export async function getVendors(): Promise<VendorRow[]> {
  const rows = await readRows(SPREADSHEET.tabs.vendors);
  return rows
    .filter((r) => r[0])
    .map((r) => ({ name: r[0], active: toBool(r[1]), notes: r[2] ?? "" }))
    .filter((v) => v.active);
}

export type ClaimTypeRow = { name: string; category: string; notes: string };
export async function getClaimTypes(): Promise<ClaimTypeRow[]> {
  const rows = await readRows(SPREADSHEET.tabs.claimTypes);
  return rows
    .filter((r) => r[0])
    .map((r) => ({ name: r[0], category: r[1] ?? "Other", notes: r[2] ?? "" }));
}

export type PersonRow = { name: string; email: string; active: boolean; onDigest: boolean; notes: string };
export async function getPeople(): Promise<PersonRow[]> {
  const rows = await readRows(SPREADSHEET.tabs.people);
  return rows
    .filter((r) => r[0])
    .map((r) => ({
      name: r[0],
      email: r[1] ?? "",
      active: toBool(r[2]),
      onDigest: toBool(r[3]),
      notes: r[4] ?? "",
    }))
    .filter((p) => p.active);
}

export type LocationRow = { code: string; name: string; active: boolean };
export async function getLocations(): Promise<LocationRow[]> {
  const rows = await readRows(SPREADSHEET.tabs.locations);
  return rows
    .filter((r) => r[0])
    .map((r) => ({ code: r[0], name: r[1] ?? "", active: toBool(r[2]) }))
    .filter((l) => l.active);
}

export type StatusRow = { name: string; notes: string };
export async function getStatuses(): Promise<StatusRow[]> {
  const rows = await readRows(SPREADSHEET.tabs.statuses);
  return rows.filter((r) => r[0]).map((r) => ({ name: r[0], notes: r[1] ?? "" }));
}

export type InstallerRow = { name: string; slug: string; active: boolean; notes: string };
export async function getInstallers(): Promise<InstallerRow[]> {
  const rows = await readRows(SPREADSHEET.tabs.installers);
  return rows
    .filter((r) => r[0])
    .map((r) => ({ name: r[0], slug: r[1] ?? "", active: toBool(r[2]), notes: r[3] ?? "" }));
}

export async function getInstallerBySlug(slug: string): Promise<InstallerRow | null> {
  const list = await getInstallers();
  return list.find((i) => i.slug === slug && i.active) ?? null;
}

/** Read existing Claim IDs from the Issues tab, return the next "YYYY-NNN" id. */
export async function getNextClaimId(): Promise<string> {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEETS_ID,
    range: `${SPREADSHEET.tabs.issues}!A2:A`,
  });
  const ids = (res.data.values ?? []).map((r) => r[0] as string).filter(Boolean);
  const year = new Date().getFullYear();
  const prefix = `${year}-`;
  const max = ids
    .filter((id) => id.startsWith(prefix))
    .map((id) => parseInt(id.slice(prefix.length), 10))
    .filter((n) => !isNaN(n))
    .reduce((a, b) => Math.max(a, b), 0);
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

/** Append a new issue row. */
export interface NewIssueRow {
  claimId: string;
  dateOpened: string; // YYYY-MM-DD
  status: string;
  location: string;
  customer: string;
  amountAtRisk?: number | "";
  claimType: string;
  supplier?: string;
  owner: string;
  photosFolderUrl?: string;
  notes?: string;
}

export async function appendIssue(row: NewIssueRow): Promise<void> {
  const sheets = getSheetsClient();
  const values = [[
    row.claimId,
    row.dateOpened,
    row.status,
    row.location,
    row.customer,
    row.amountAtRisk ?? "",
    row.claimType,
    row.supplier ?? "",
    "", // Date Filed with Vendor — empty at intake
    "", // Vendor Claim #
    "", // Materials Received Date
    "", // Materials $
    "", // Labor Received Date
    "", // Labor $
    row.owner,
    row.photosFolderUrl ?? "",
    row.notes ?? "",
  ]];
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEETS_ID,
    range: `${SPREADSHEET.tabs.issues}!A:Q`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });
}

/** Fetch a single issue by Claim ID. Returns null if not found. */
export async function getIssue(claimId: string) {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEETS_ID,
    range: `${SPREADSHEET.tabs.issues}!A2:Q`,
  });
  const rows = (res.data.values ?? []) as string[][];
  const row = rows.find((r) => r[0] === claimId);
  if (!row) return null;
  return {
    claimId: row[0],
    dateOpened: row[1],
    status: row[2],
    location: row[3],
    customer: row[4],
    amountAtRisk: row[5],
    claimType: row[6],
    supplier: row[7],
    dateFiledWithVendor: row[8],
    vendorClaimNumber: row[9],
    materialsReceivedDate: row[10],
    materialsAmount: row[11],
    laborReceivedDate: row[12],
    laborAmount: row[13],
    owner: row[14],
    photosFolderUrl: row[15],
    notes: row[16],
  };
}

/** Update an issue by Claim ID. Rewrites the entire row to keep the API simple. */
export interface UpdateIssueInput {
  status?: string;
  location?: string;
  customer?: string;
  amountAtRisk?: number | "";
  claimType?: string;
  supplier?: string;
  dateFiledWithVendor?: string;
  vendorClaimNumber?: string;
  materialsReceivedDate?: string;
  materialsAmount?: number | "";
  laborReceivedDate?: string;
  laborAmount?: number | "";
  owner?: string;
  notes?: string;
}

export async function updateIssue(claimId: string, patch: UpdateIssueInput): Promise<boolean> {
  const sheets = getSheetsClient();
  // Find row index
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEETS_ID,
    range: `${SPREADSHEET.tabs.issues}!A2:Q`,
  });
  const rows = (res.data.values ?? []) as string[][];
  const rowIdx = rows.findIndex((r) => r[0] === claimId);
  if (rowIdx === -1) return false;
  const existing = rows[rowIdx];
  // Build the merged row
  const merged = [
    existing[0], // Claim ID (immutable)
    existing[1], // Date Opened (immutable)
    patch.status ?? existing[2] ?? "",
    patch.location ?? existing[3] ?? "",
    patch.customer ?? existing[4] ?? "",
    patch.amountAtRisk !== undefined ? (patch.amountAtRisk === "" ? "" : patch.amountAtRisk) : existing[5] ?? "",
    patch.claimType ?? existing[6] ?? "",
    patch.supplier ?? existing[7] ?? "",
    patch.dateFiledWithVendor ?? existing[8] ?? "",
    patch.vendorClaimNumber ?? existing[9] ?? "",
    patch.materialsReceivedDate ?? existing[10] ?? "",
    patch.materialsAmount !== undefined ? (patch.materialsAmount === "" ? "" : patch.materialsAmount) : existing[11] ?? "",
    patch.laborReceivedDate ?? existing[12] ?? "",
    patch.laborAmount !== undefined ? (patch.laborAmount === "" ? "" : patch.laborAmount) : existing[13] ?? "",
    patch.owner ?? existing[14] ?? "",
    existing[15] ?? "", // Photos URL (immutable — set on create)
    patch.notes ?? existing[16] ?? "",
  ];
  // Row in sheet = rowIdx + 2 (0-indexed array + header)
  const sheetRow = rowIdx + 2;
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEETS_ID,
    range: `${SPREADSHEET.tabs.issues}!A${sheetRow}:Q${sheetRow}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [merged] },
  });
  return true;
}

/** Fetch all issues (for the dashboard). */
export async function listIssues() {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEETS_ID,
    range: `${SPREADSHEET.tabs.issues}!A2:Q`,
  });
  const rows = (res.data.values ?? []) as string[][];
  return rows
    .filter((r) => r[0])
    .map((r) => ({
      claimId: r[0],
      dateOpened: r[1],
      status: r[2],
      location: r[3],
      customer: r[4],
      amountAtRisk: r[5],
      claimType: r[6],
      supplier: r[7],
      dateFiledWithVendor: r[8],
      vendorClaimNumber: r[9],
      materialsReceivedDate: r[10],
      materialsAmount: r[11],
      laborReceivedDate: r[12],
      laborAmount: r[13],
      owner: r[14],
      photosFolderUrl: r[15],
      notes: r[16],
    }));
}
