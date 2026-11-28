import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createR2PresignedPutUrl, getR2Config } from "@/lib/r2";

const ALLOWED_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
};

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
