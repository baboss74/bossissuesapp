import { getDriveClient } from "./sheets";

const PHOTOS_PARENT = process.env.DRIVE_PHOTOS_PARENT_FOLDER_ID!;

/** Create a Drive subfolder for a specific issue and return its web URL. */
export async function createIssueFolder(
  claimId: string,
  customer: string
): Promise<{ id: string; webViewLink: string }> {
  const drive = getDriveClient();
  const name = `${claimId} ${customer}`.trim();
  const res = await drive.files.create({
    requestBody: {
      name,
      mimeType: "application/vnd.google-apps.folder",
      parents: [PHOTOS_PARENT],
    },
    fields: "id,webViewLink",
    supportsAllDrives: true,
  });
  if (!res.data.id || !res.data.webViewLink) {
    throw new Error("Drive folder created but no id/link returned");
  }
  return { id: res.data.id, webViewLink: res.data.webViewLink };
}
