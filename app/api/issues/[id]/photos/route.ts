import { NextRequest, NextResponse } from "next/server";
import { getIssue } from "@/lib/sheets-data";
import { extractFolderId, listIssuePhotos, uploadIssuePhoto } from "@/lib/drive";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const issue = await getIssue(id);
  if (!issue) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 });
  }
  const folderId = extractFolderId(issue.photosFolderUrl);
  if (!folderId) {
    return NextResponse.json({ photos: [] });
  }
  const photos = await listIssuePhotos(folderId);
  return NextResponse.json({ photos });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const issue = await getIssue(id);
  if (!issue) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 });
  }
  const folderId = extractFolderId(issue.photosFolderUrl);
  if (!folderId) {
    return NextResponse.json(
      { error: "Issue has no photo folder URL" },
      { status: 400 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }

  const files = formData.getAll("file").filter((v): v is File => v instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }

  const uploaded = [];
  const errors: string[] = [];
  for (const file of files) {
    try {
      const arrayBuf = await file.arrayBuffer();
      const buf = Buffer.from(arrayBuf);
      const photo = await uploadIssuePhoto(
        folderId,
        file.name,
        file.type || "application/octet-stream",
        buf
      );
      uploaded.push(photo);
    } catch (e) {
      errors.push(`${file.name}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  return NextResponse.json({ uploaded, errors });
}
