import { google } from "googleapis";

const DRIVE_FOLDER = process.env.DRIVE_PHOTOS_PARENT_FOLDER_ID;
const EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n");

const auth = new google.auth.JWT({
  email: EMAIL,
  key: KEY,
  scopes: ["https://www.googleapis.com/auth/drive"],
});
const drive = google.drive({ version: "v3", auth });

// 1. List the folder
const list = await drive.files.list({
  q: `'${DRIVE_FOLDER}' in parents and trashed = false`,
  fields: "files(id,name,mimeType,parents,driveId,owners(emailAddress))",
  supportsAllDrives: true,
  includeItemsFromAllDrives: true,
});
console.log("Folder contents:");
console.log(JSON.stringify(list.data.files, null, 2));

// 2. Try to find any stray smoke-test files anywhere this service account can see
const stray = await drive.files.list({
  q: "name = '_smoke-test.txt' and trashed = false",
  fields: "files(id,name,parents,driveId,owners(emailAddress))",
  supportsAllDrives: true,
  includeItemsFromAllDrives: true,
});
console.log("\nAny _smoke-test.txt anywhere:");
console.log(JSON.stringify(stray.data.files, null, 2));

// 3. Get the folder itself to see its driveId
const folder = await drive.files.get({
  fileId: DRIVE_FOLDER,
  fields: "id,name,driveId,mimeType,parents",
  supportsAllDrives: true,
});
console.log("\nFolder metadata:");
console.log(JSON.stringify(folder.data, null, 2));
