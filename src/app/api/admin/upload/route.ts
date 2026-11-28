import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getAdminSession } from "@/lib/auth";
import { createR2PresignedPutUrl, getR2Config } from "@/lib/r2";
import {
  getImageStorageProvider,
  getImageStorageStatus,
} from "@/lib/image-storage";

const ALLOWED_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
};
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(getImageStorageStatus());
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const provider = getImageStorageProvider();
  if (provider === "blob") {
    const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (!token) {
      return NextResponse.json(
        { error: "BLOB_READ_WRITE_TOKEN belum dikonfigurasi." },
        { status: 400 }
      );
    }

    let body: HandleUploadBody;
    try {
      body = (await req.json()) as HandleUploadBody;
    } catch {
      return NextResponse.json({ error: "Data upload tidak valid." }, { status: 400 });
    }

    try {
      const result = await handleUpload({
        request: req,
        body,
        token,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          if (clientPayload !== "content" && clientPayload !== "covers") {
            throw new Error("Tujuan upload gambar tidak valid.");
          }
          if (
            !pathname.startsWith(`${clientPayload}/`) ||
            !Object.values(ALLOWED_TYPES).includes(
              pathname.split(".").pop()?.toLowerCase() ?? ""
            )
          ) {
            throw new Error("Nama file gambar tidak valid.");
          }

          return {
            allowedContentTypes: Object.keys(ALLOWED_TYPES),
            maximumSizeInBytes: MAX_FILE_SIZE,
            addRandomSuffix: true,
            tokenPayload: clientPayload,
          };
        },
      });
      return NextResponse.json(result);
    } catch (err) {
      console.error("Vercel Blob upload failed:", err);
      return NextResponse.json(
        { error: "Gagal memproses upload ke Vercel Blob." },
        { status: 500 }
      );
    }
  }

  const config = getR2Config();
  if (!config) {
    return NextResponse.json(
      { error: "Cloudflare R2 belum dikonfigurasi di environment variable." },
      { status: 400 }
    );
  }

  let body: { contentType?: unknown; purpose?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const contentType =
    typeof body.contentType === "string" ? body.contentType.trim() : "";
  const ext = ALLOWED_TYPES[contentType];
  if (!ext) {
    return NextResponse.json(
      { error: "Format gambar harus WebP, JPG, PNG, atau AVIF." },
      { status: 400 }
    );
  }

  const purpose = body.purpose === "content" ? "content" : "covers";
  const yearMonth = new Date().toISOString().slice(0, 7);
  const randomId = crypto.randomBytes(8).toString("hex");
  const objectKey = `${purpose}/${yearMonth}/${randomId}.${ext}`;

  const { uploadUrl, publicFileUrl } = createR2PresignedPutUrl(
    config,
    objectKey,
    contentType
  );

  return NextResponse.json({ uploadUrl, publicFileUrl });
}
