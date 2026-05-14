import { google } from "googleapis";

const auth = new google.auth.JWT({
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: process.env.GOOGLE_SERVICE_ACCOUNT_KEY.replace(/\\n/g, "\n"),
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});
const sheets = google.sheets({ version: "v4", auth });
const r = await sheets.spreadsheets.values.get({
  spreadsheetId: process.env.SHEETS_SPREADSHEET_ID,
  range: "Issues!A2:Q",
});
const rows = r.data.values || [];
console.log("Total rows in Issues:", rows.length);
console.log("");
console.log("Latest row:");
const labels = [
  "Claim ID", "Date Opened", "Status", "Loc", "Customer", "$ at Risk",
  "Claim Type", "Supplier", "Date Filed", "Vendor Claim #",
  "Materials Recv Date", "Materials $", "Labor Recv Date", "Labor $",
  "Owner", "Photos", "Notes",
];
const newest = rows[rows.length - 1];
newest.forEach((v, i) => {
  if (v !== "" && v != null) console.log("  " + labels[i] + ": " + v);
});
