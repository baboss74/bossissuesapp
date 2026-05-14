"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  claimId: string;
}

export default function PhotoUploader({ claimId }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  async function handleFiles(files: FileList) {
    if (files.length === 0) return;
    setError(null);
    setUploading(true);
    setProgress(`Uploading ${files.length} file${files.length === 1 ? "" : "s"}…`);

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("file", files[i]);
    }

    try {
      const res = await fetch(`/api/issues/${claimId}/photos`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Upload failed");
      }
      if (data.errors && data.errors.length > 0) {
        setError(`Some files failed: ${data.errors.join("; ")}`);
      }
      setProgress(`Uploaded ${data.uploaded.length} file${data.uploaded.length === 1 ? "" : "s"}.`);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setProgress(null);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,application/pdf"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
        disabled={uploading}
        className="block w-full text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-700 disabled:opacity-50"
      />
      <p className="mt-1 text-xs text-zinc-500">
        Pick one or more photos, or take a photo with your phone camera. Goes
        straight to the issue&apos;s Drive folder.
      </p>
      {progress && !error && (
        <div className="mt-2 text-sm text-green-700">{progress}</div>
      )}
      {error && <div className="mt-2 text-sm text-red-700">{error}</div>}
    </div>
  );
}
