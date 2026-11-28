"use client";

import { upload } from "@vercel/blob/client";

const ALLOWED_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
};
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type UploadStatus = {
  enabled: boolean;
  provider: "blob" | "r2";
  error?: string;
};

type PresignedUpload = {
  uploadUrl: string;
  publicFileUrl: string;
  error?: string;
};

function getErrorMessage(value: unknown, fallback: string): string {
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }
  return fallback;
}

export async function uploadAdminImage(
  file: File,
  purpose: "content" | "covers"
): Promise<string> {
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    throw new Error("Format gambar harus WebP, JPG, PNG, atau AVIF.");
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar harus lebih dari 0 dan maksimal 5 MB.");
  }

  const statusResponse = await fetch("/api/admin/upload", { cache: "no-store" });
  const status = (await statusResponse.json()) as UploadStatus;
  if (!statusResponse.ok || !status.enabled) {
    throw new Error(
      getErrorMessage(status, "Penyimpanan gambar belum dikonfigurasi.")
    );
  }

  const yearMonth = new Date().toISOString().slice(0, 7);
  if (status.provider === "blob") {
    const blob = await upload(
      `${purpose}/${yearMonth}/${crypto.randomUUID()}.${extension}`,
      file,
      {
        access: "public",
        contentType: file.type,
        handleUploadUrl: "/api/admin/upload",
        clientPayload: purpose,
      }
    );
    return blob.url;
  }

  const presignResponse = await fetch("/api/admin/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: file.type, purpose }),
  });
  const presigned = (await presignResponse.json()) as PresignedUpload;
  if (!presignResponse.ok) {
    throw new Error(
      getErrorMessage(presigned, "Gagal menyiapkan upload gambar.")
    );
  }

  const uploadResponse = await fetch(presigned.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!uploadResponse.ok) {
    throw new Error("Gagal mengunggah gambar ke Cloudflare R2.");
  }

  return presigned.publicFileUrl;
}
