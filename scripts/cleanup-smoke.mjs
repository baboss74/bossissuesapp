import { google } from "googleapis";

const KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n");
const auth = new google.auth.JWT({
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: KEY,
  scopes: ["https://www.googleapis.com/auth/drive"],
});
const drive = google.drive({ version: "v3", auth });

// Try trash (move to bin) instead of permanent delete.
try {
  await drive.files.update({
    fileId: "1bUYodU7HC3ua1mfWRU-Ou0ru5J-XHrhd",
    requestBody: { trashed: true },
    supportsAllDrives: true,
  });
  console.log("trashed OK");
} catch (e) {
  console.error("trash failed:", e.message);
}
