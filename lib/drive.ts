import { Readable } from "node:stream";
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

/** Extract the folder ID from a Drive folder URL like
 *  https://drive.google.com/drive/folders/<ID>?... */
export function extractFolderId(url: string | undefined | null): string | null {
  if (!url) return null;
  const m = url.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

export interface DrivePhoto {
  id: string;
  name: string;
  mimeType: string;
  webViewLink: string;
  thumbnailLink?: string;
  createdTime?: string;
}

/** List image/photo files in an issue's folder. */
export async function listIssuePhotos(folderId: string): Promise<DrivePhoto[]> {
  const drive = getDriveClient();
  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id,name,mimeType,webViewLink,thumbnailLink,createdTime)",
    orderBy: "createdTime desc",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });
  return (res.data.files ?? []).map((f) => ({
    id: f.id!,
    name: f.name!,
    mimeType: f.mimeType!,
    webViewLink: f.webViewLink!,
    thumbnailLink: f.thumbnailLink ?? undefined,
    createdTime: f.createdTime ?? undefined,
  }));
}

/** Upload a single file to an issue's folder. */
export async function uploadIssuePhoto(
  folderId: string,
  name: string,
  mimeType: string,
  bytes: Buffer
): Promise<DrivePhoto> {
  const drive = getDriveClient();
  const res = await drive.files.create({
    requestBody: {
      name,
      parents: [folderId],
      mimeType,
    },
    media: {
      mimeType,
      body: Readable.from(bytes),
    },
    fields: "id,name,mimeType,webViewLink,thumbnailLink,createdTime",
    supportsAllDrives: true,
  });
  const f = res.data;
  return {
    id: f.id!,
    name: f.name!,
    mimeType: f.mimeType!,
    webViewLink: f.webViewLink!,
    thumbnailLink: f.thumbnailLink ?? undefined,
    createdTime: f.createdTime ?? undefined,
  };
}
