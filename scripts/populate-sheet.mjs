// Populate the Boss Issues backing Sheet with all tabs, headers, and seed data.
// Run with: node --env-file=.env.local scripts/populate-sheet.mjs
import { google } from "googleapis";

const SHEETS_ID = process.env.SHEETS_SPREADSHEET_ID;
const KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n");

const auth = new google.auth.JWT({
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: KEY,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});
const sheets = google.sheets({ version: "v4", auth });

// --- Schema ---
const TABS = {
  Issues: [
    "Claim ID", "Date Opened", "Status", "Location", "Customer", "$ at Risk",
    "Claim Type", "Supplier", "Date Filed with Vendor", "Vendor Claim #",
    "Materials Received Date", "Materials $", "Labor Received Date", "Labor $",
    "Owner", "Photos", "Notes",
  ],
  Vendors: ["Name", "Active?", "Notes"],
  "Claim Types": ["Type", "Category", "Notes"],
  People: ["Name", "Email", "Active?", "On Digest?", "Notes"],
  Locations: ["Code", "Full Name", "Active?"],
  Statuses: ["Status", "Notes"],
  Settings: ["Setting", "Value", "Notes"],
};

const SEED = {
  Vendors: [
    ["All Tile", true, ""],
    ["American Olean", true, ""],
    ["Beauflor", true, ""],
    ["CCA", true, "Co-op — typical Labor credit source for Beautiful Guarantee claims"],
    ["CCS", true, ""],
    ["Dal Tile", true, ""],
    ["Dixie", true, ""],
    ["Engineered Floors", true, ""],
    ["Florstar", true, ""],
    ["Global Direct", true, ""],
    ["Herregan", true, ""],
    ["L.W. Mountain", true, ""],
    ["Mannington", true, ""],
    ["Mohawk", true, ""],
    ["MSI", true, ""],
    ["Provenza", true, ""],
    ["Shaw", true, ""],
    ["Soho", true, ""],
    ["Stanton", true, ""],
    ["Virginia Tile", true, ""],
  ],
  "Claim Types": [
    ["Defective Material", "Standard", ""],
    ["Install Issue", "Standard", ""],
    ["Damaged in Transit", "Standard", ""],
    ["Customer Complaint", "Standard", ""],
    ["Beautiful Guarantee", "BG", "Usually 2 credits — Labor from CCA, Materials from manufacturer"],
    ["Return - Wrong Color Shipped", "Return", ""],
    ["Return - Damaged in Shipping", "Return", ""],
    ["Return - Ordered Wrong", "Return", ""],
    ["Return - Other", "Return", ""],
    ["Internal - Workmanship", "Internal", "Installer redo, no vendor involved"],
    ["Internal - Missing Material", "Internal", "Forgot to order, need to complete"],
    ["Other (specify in notes)", "Other", "Catch-all for one-offs"],
  ],
  People: [
    ["Ben", "bboss@bosscarpetone.com", true, true, "Owner"],
    ["Jenine", "Jenine@bosscarpetone.com", true, true, "Sales & Ops Manager — customer comms"],
    ["Michelle", "mgahan@bosscarpetone.com", true, true, "Accountant — credit verification"],
    ["Brian", "", true, false, "Operations/Logistics — inspections, DX/CO"],
    ["Bill", "", true, false, "Commercial Manager"],
    ["Javier", "", true, false, "Freeport location manager"],
    ["Kurt", "", true, false, "Freeport warehouse manager"],
    ["Jack", "", true, false, "Peoria"],
  ],
  Locations: [
    ["DX", "Dixon (Main Office)", true],
    ["FR", "Freeport", true],
    ["PO", "Peoria", true],
    ["CO", "Commercial Project", true],
  ],
  Statuses: [
    ["New", "Just opened, awaiting first action"],
    ["Filed with Vendor", "Submitted to supplier, waiting for response"],
    ["Customer Resolution", "Customer still being made whole (replacement, refund, repair)"],
    ["Awaiting Credit", "Customer side done, waiting on vendor reimbursement"],
    ["On Hold", "Stuck — vendor disputing, awaiting info, etc."],
    ["Closed-Full", "Resolved with full reimbursement"],
    ["Closed-Partial", "Resolved with partial reimbursement"],
    ["Denied", "Vendor declined claim"],
  ],
  Settings: [
    ["Stage 4 Threshold (days)", 7, "Customer resolution alert if Status = Customer Resolution longer than this"],
    ["Stage 5 Threshold (days)", 30, "Vendor credit alert if Date Filed older than this and Status not closed"],
    ["Digest Day", "Monday", "Day of week to send weekly digest"],
    ["Digest Time", "07:00", "Hour to send (24h format, sheet timezone)"],
    ["Recipient 1", "bboss@bosscarpetone.com", "Ben (owner)"],
    ["Recipient 2", "Jenine@bosscarpetone.com", "Jenine"],
    ["Recipient 3", "mgahan@bosscarpetone.com", "Michelle"],
    ["Immediate alert: Ben", "bboss@bosscarpetone.com", "Pinged on installer field reports"],
    ["Immediate alert: Brian", "", "Pinged on installer field reports — set when Brian's email is known"],
  ],
};

// 4 in-flight claims migrated from the legacy sheet.
// Dates as ISO strings; Sheets will format them based on column format we'll apply.
const ISSUES_SEED = [
  ["2026-001", "2025-09-29", "Awaiting Credit", "DX", "Nelson", 1018.38, "Beautiful Guarantee", "Shaw", "2025-09-29", "", "", "", "", "", "Michelle", "", "Migrated from legacy row 43. BG submitted to Shaw (Materials) & CCA (Labor) 09/29/25. Invoice 74472/74691."],
  ["2026-002", "2025-10-16", "Awaiting Credit", "FR", "Berens", 4571.62, "Beautiful Guarantee", "Mohawk", "2025-10-16", "600056414", "", "", "", "", "Michelle", "", "Migrated from legacy row 44. BG submitted to Mohawk 10/16/25. Mohawk-only — no CCA labor track. Invoice 74831/75090."],
  ["2026-003", "2026-02-27", "Awaiting Credit", "DX", "Tieman", 985.75, "Beautiful Guarantee", "Shaw", "2026-02-27", "", "", "", "", "", "Michelle", "", "Migrated from legacy row 45. BG submitted to Shaw (Materials) & CCA (Labor) 02/27/26. Invoice 75215/76708."],
  ["2026-004", "2026-05-05", "Filed with Vendor", "DX", "Bonnell", "", "Defective Material", "Stanton", "2026-05-05", "", "", "", "", "", "Jenine", "", "Migrated from legacy row 46. Mixed dye lots — vendor sent pallet of vinyl tile in multiple dye lots. Submitted to Stanton 5/5/26. $ amount TBD. Invoice 155560."],
];

// --- Step 1: read current sheet metadata ---
console.log("Reading current sheet structure...");
const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEETS_ID });
const existingSheets = meta.data.sheets.map(s => ({
  title: s.properties.title,
  sheetId: s.properties.sheetId,
}));
console.log("Existing tabs:", existingSheets.map(s => s.title).join(", "));

// --- Step 2: add the new tabs we need (skip any that already exist) ---
const tabNames = Object.keys(TABS);
const toAdd = tabNames.filter(t => !existingSheets.some(s => s.title === t));
const addRequests = toAdd.map(title => ({
  addSheet: { properties: { title, gridProperties: { rowCount: 1000, columnCount: TABS[title].length } } },
}));

let response;
if (addRequests.length > 0) {
  console.log(`Creating tabs: ${toAdd.join(", ")}`);
  response = await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEETS_ID,
    requestBody: { requests: addRequests },
  });
}

// --- Step 3: re-read so we have all sheet IDs ---
const metaAfter = await sheets.spreadsheets.get({ spreadsheetId: SHEETS_ID });
const allSheets = metaAfter.data.sheets.map(s => ({
  title: s.properties.title,
  sheetId: s.properties.sheetId,
}));

// --- Step 4: delete the default "Sheet1" if it still exists ---
const sheet1 = allSheets.find(s => s.title === "Sheet1");
if (sheet1) {
  console.log("Deleting default Sheet1...");
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEETS_ID,
    requestBody: { requests: [{ deleteSheet: { sheetId: sheet1.sheetId } }] },
  });
}

// --- Step 5: write headers + seed data ---
const valueRanges = [];
for (const [title, headers] of Object.entries(TABS)) {
  valueRanges.push({
    range: `${title}!A1`,
    values: [headers],
  });
  if (SEED[title]) {
    valueRanges.push({
      range: `${title}!A2`,
      values: SEED[title],
    });
  }
}
// Issues tab also gets the 4 migrated rows
valueRanges.push({ range: "Issues!A2", values: ISSUES_SEED });

console.log(`Writing ${valueRanges.length} ranges...`);
await sheets.spreadsheets.values.batchUpdate({
  spreadsheetId: SHEETS_ID,
  requestBody: { valueInputOption: "USER_ENTERED", data: valueRanges },
});

// --- Step 6: format headers (bold, dark blue background, white text, frozen row) ---
const finalMeta = await sheets.spreadsheets.get({ spreadsheetId: SHEETS_ID });
const finalSheets = finalMeta.data.sheets;

const formatRequests = [];
for (const sh of finalSheets) {
  const sheetId = sh.properties.sheetId;
  const numCols = TABS[sh.properties.title]?.length ?? 1;

  formatRequests.push({
    repeatCell: {
      range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: numCols },
      cell: {
        userEnteredFormat: {
          backgroundColor: { red: 0.122, green: 0.220, blue: 0.392 },
          textFormat: { foregroundColor: { red: 1, green: 1, blue: 1 }, bold: true, fontSize: 11 },
          horizontalAlignment: "CENTER",
          verticalAlignment: "MIDDLE",
          wrapStrategy: "WRAP",
        },
      },
      fields: "userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,wrapStrategy)",
    },
  });
  formatRequests.push({
    updateSheetProperties: {
      properties: { sheetId, gridProperties: { frozenRowCount: 1 } },
      fields: "gridProperties.frozenRowCount",
    },
  });
}

await sheets.spreadsheets.batchUpdate({
  spreadsheetId: SHEETS_ID,
  requestBody: { requests: formatRequests },
});

console.log("Done. Open the Sheet to see the result.");
