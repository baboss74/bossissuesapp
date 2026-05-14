// One-shot: add an Installers tab to the Sheet, seeded with names from
// the TimeCards project memory + a random 8-char slug per installer.
// Each installer's unique URL is /field/<slug>.
import { google } from "googleapis";
import { randomBytes } from "node:crypto";

const SHEETS_ID = process.env.SHEETS_SPREADSHEET_ID;
const auth = new google.auth.JWT({
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: process.env.GOOGLE_SERVICE_ACCOUNT_KEY.replace(/\\n/g, "\n"),
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});
const sheets = google.sheets({ version: "v4", auth });

const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEETS_ID });
const existing = meta.data.sheets.map((s) => s.properties.title);

if (!existing.includes("Installers")) {
  console.log("Creating Installers tab...");
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEETS_ID,
    requestBody: {
      requests: [
        { addSheet: { properties: { title: "Installers", gridProperties: { rowCount: 100, columnCount: 4 } } } },
      ],
    },
  });
}

const names = ["Tim Shaver", "Jesus Castro", "Brian Chapa", "Aaron House", "Jake VonderSmith", "Jared Genung", "Andy Carr", "Tim Kirven"];
const rows = names.map((name) => [name, randomBytes(4).toString("hex"), true, ""]);

console.log("Writing headers + installer rows...");
await sheets.spreadsheets.values.update({
  spreadsheetId: SHEETS_ID,
  range: "Installers!A1:D1",
  valueInputOption: "USER_ENTERED",
  requestBody: { values: [["Name", "Field Slug", "Active?", "Notes"]] },
});
await sheets.spreadsheets.values.update({
  spreadsheetId: SHEETS_ID,
  range: "Installers!A2",
  valueInputOption: "USER_ENTERED",
  requestBody: { values: rows },
});

// Format header row
const newMeta = await sheets.spreadsheets.get({ spreadsheetId: SHEETS_ID });
const installersSheet = newMeta.data.sheets.find((s) => s.properties.title === "Installers");
await sheets.spreadsheets.batchUpdate({
  spreadsheetId: SHEETS_ID,
  requestBody: {
    requests: [
      {
        repeatCell: {
          range: { sheetId: installersSheet.properties.sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 4 },
          cell: {
            userEnteredFormat: {
              backgroundColor: { red: 0.122, green: 0.220, blue: 0.392 },
              textFormat: { foregroundColor: { red: 1, green: 1, blue: 1 }, bold: true, fontSize: 11 },
              horizontalAlignment: "CENTER",
            },
          },
          fields: "userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)",
        },
      },
      {
        updateSheetProperties: {
          properties: { sheetId: installersSheet.properties.sheetId, gridProperties: { frozenRowCount: 1 } },
          fields: "gridProperties.frozenRowCount",
        },
      },
    ],
  },
});

console.log("\nField URLs (give each installer their own URL):");
for (const [name, slug] of rows) {
  console.log(`  ${name.padEnd(20)} https://bossissues.vercel.app/field/${slug}`);
}
