import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createR2PresignedPutUrl, getR2Config } from "@/lib/r2";

const ALLOWED_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
};
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function hasValidImageSignature(contentType: string, data: Buffer): boolean {
  switch (contentType) {
    case "image/jpeg":
      return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
    case "image/png":
      return data.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      );
    case "image/webp":
      return (
        data.subarray(0, 4).toString("ascii") === "RIFF" &&
        data.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/avif": {
      const brand = data.subarray(8, 12).toString("ascii");
      return data.subarray(4, 8).toString("ascii") === "ftyp" &&
        (brand === "avif" || brand === "avis");
    }
    default:
      return false;
  }
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ enabled: Boolean(getR2Config()) });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (req.headers.get("content-type")?.includes("multipart/form-data")) {
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json({ error: "Data upload tidak valid." }, { status: 400 });
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran gambar harus lebih dari 0 dan maksimal 5 MB." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format gambar harus WebP, JPG, PNG, atau AVIF." },
        { status: 400 }
      );
    }

    const fileData = Buffer.from(await file.arrayBuffer());
    if (!hasValidImageSignature(file.type, fileData)) {
      return NextResponse.json(
        { error: "Isi file tidak sesuai dengan format gambar yang dipilih." },
        { status: 400 }
      );
    }

    const filename = `${crypto.randomBytes(12).toString("hex")}.${ext}`;
    const imageDirectory = path.join(process.cwd(), "public", "img");
    try {
      await mkdir(imageDirectory, { recursive: true });
      await writeFile(path.join(imageDirectory, filename), fileData, { flag: "wx" });
    } catch (err) {
      console.error("Local image upload failed:", err);
      return NextResponse.json(
        {
          error:
            "Gagal menyimpan gambar ke public/img. Pastikan server memiliki izin menulis.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ filename });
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

  const yearMonth = new Date().toISOString().slice(0, 7);
  const randomId = crypto.randomBytes(8).toString("hex");
  const folder = body.purpose === "content" ? "content" : "covers";
  const objectKey = `${folder}/${yearMonth}/${randomId}.${ext}`;

  const { uploadUrl, publicFileUrl } = createR2PresignedPutUrl(
    config,
    objectKey,
    contentType
  );

  return NextResponse.json({ uploadUrl, publicFileUrl });
}
