import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { certificates } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { CACHE_TAGS, getAllCertificatesAdmin } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getAllCertificatesAdmin();
  return NextResponse.json({ certificates: data });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const sortOrder =
    typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
      ? body.sortOrder
      : 0;
  const isVisible = typeof body.isVisible === "boolean" ? body.isVisible : true;

  if (!title || !description || !image) {
    return NextResponse.json(
      { error: "Nama, deskripsi, dan gambar sertifikat wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const db = requireDb();
    const [created] = await db
      .insert(certificates)
      .values({ title, description, image, sortOrder, isVisible })
      .returning();

    revalidateTag(CACHE_TAGS.certificates);
    revalidatePath("/certificates");
    return NextResponse.json({ certificate: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat sertifikat.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
