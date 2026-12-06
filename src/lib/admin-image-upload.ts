"use client";

import { upload } from "@vercel/blob/client";

const ALLOWED_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
]);
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const WEBP_QUALITY = 0.85;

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

async function convertToWebp(file: File): Promise<Blob> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Format gambar harus WebP, JPG, PNG, atau AVIF.");
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar harus lebih dari 0 dan maksimal 5 MB.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Gambar tidak dapat dibaca atau formatnya tidak didukung.");
  }

  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Browser tidak mendukung konversi gambar.");
    }

    context.drawImage(bitmap, 0, 0);
    const webp = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Gagal mengonversi gambar ke WebP."));
        },
        "image/webp",
        WEBP_QUALITY
      );
    });

    if (webp.type !== "image/webp") {
      throw new Error("Browser tidak mendukung konversi gambar ke WebP.");
    }
    if (webp.size === 0 || webp.size > MAX_FILE_SIZE) {
      throw new Error("Ukuran gambar WebP harus lebih dari 0 dan maksimal 5 MB.");
    }
    return webp;
  } finally {
    bitmap.close();
  }
}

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
  const statusResponse = await fetch("/api/admin/upload", { cache: "no-store" });
  const status = (await statusResponse.json()) as UploadStatus;
  if (!statusResponse.ok || !status.enabled) {
    throw new Error(
      getErrorMessage(status, "Penyimpanan gambar belum dikonfigurasi.")
    );
  }

  const webpFile = await convertToWebp(file);
  const yearMonth = new Date().toISOString().slice(0, 7);
  if (status.provider === "blob") {
    const blob = await upload(
      `${purpose}/${yearMonth}/${crypto.randomUUID()}.webp`,
      webpFile,
      {
        access: "public",
        contentType: "image/webp",
        handleUploadUrl: "/api/admin/upload",
        clientPayload: purpose,
      }
    );
    return blob.url;
  }

  const presignResponse = await fetch("/api/admin/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: "image/webp", purpose }),
  });
  const presigned = (await presignResponse.json()) as PresignedUpload;
  if (!presignResponse.ok) {
    throw new Error(
      getErrorMessage(presigned, "Gagal menyiapkan upload gambar.")
    );
  }

  const uploadResponse = await fetch(presigned.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/webp" },
    body: webpFile,
  });
  if (!uploadResponse.ok) {
    throw new Error("Gagal mengunggah gambar ke Cloudflare R2.");
  }

  return presigned.publicFileUrl;
}
