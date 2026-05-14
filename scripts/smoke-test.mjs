// Verify Sheets + Drive credentials are wired up correctly.
// Run with: node --env-file=.env.local scripts/smoke-test.mjs
import { google } from "googleapis";

const SHEETS_ID = process.env.SHEETS_SPREADSHEET_ID;
const DRIVE_FOLDER = process.env.DRIVE_PHOTOS_PARENT_FOLDER_ID;
const EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n");

const auth = new google.auth.JWT({
  email: EMAIL,
  key: KEY,
  scopes: [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive",
  ],
});

console.log("Testing as:", EMAIL);
console.log("");

// --- Sheets read test ---
try {
  const sheets = google.sheets({ version: "v4", auth });
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEETS_ID });
  console.log("✓ Sheet OK:", meta.data.properties.title);
  console.log("  Existing tabs:", meta.data.sheets.map(s => s.properties.title).join(", "));
} catch (e) {
  console.error("✗ Sheet FAILED:", e.message);
}

console.log("");

// --- Sheets write test (write to A1, then erase) ---
try {
  const sheets = google.sheets({ version: "v4", auth });
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEETS_ID,
    range: "Sheet1!A1",
    valueInputOption: "RAW",
    requestBody: { values: [["✓ write test " + new Date().toISOString()]] },
  });
  console.log("✓ Sheet write OK (wrote a timestamp to Sheet1!A1)");
  await sheets.spreadsheets.values.clear({
    spreadsheetId: SHEETS_ID,
    range: "Sheet1!A1",
  });
  console.log("  cleaned up");
} catch (e) {
  console.error("✗ Sheet write FAILED:", e.message);
}

console.log("");

// --- Drive folder test (list contents, write+delete a tiny test file) ---
try {
  const drive = google.drive({ version: "v3", auth });
  const list = await drive.files.list({
    q: `'${DRIVE_FOLDER}' in parents and trashed = false`,
    fields: "files(id,name,mimeType)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });
  console.log(`✓ Drive folder OK: ${list.data.files.length} item(s) inside currently`);

  const created = await drive.files.create({
    requestBody: {
      name: "_smoke-test.txt",
      parents: [DRIVE_FOLDER],
      mimeType: "text/plain",
    },
    media: { mimeType: "text/plain", body: "smoke test " + new Date().toISOString() },
    fields: "id",
    supportsAllDrives: true,
  });
  console.log("✓ Drive write OK (created _smoke-test.txt, id=" + created.data.id + ")");
  await drive.files.delete({ fileId: created.data.id, supportsAllDrives: true });
  console.log("  cleaned up");
} catch (e) {
  console.error("✗ Drive FAILED:", e.message);
}
