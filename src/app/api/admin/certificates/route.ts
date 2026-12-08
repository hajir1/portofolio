import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { categories, certificates } from "@/db/schema";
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
  if (body.titleEn != null && typeof body.titleEn !== "string") {
    return NextResponse.json({ error: "Nama bahasa Inggris tidak valid." }, { status: 400 });
  }
  if (body.descriptionEn != null && typeof body.descriptionEn !== "string") {
    return NextResponse.json({ error: "Deskripsi bahasa Inggris tidak valid." }, { status: 400 });
  }
  const titleEn =
    typeof body.titleEn === "string" ? body.titleEn.trim() || null : null;
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const descriptionEn =
    typeof body.descriptionEn === "string"
      ? body.descriptionEn.trim() || null
      : null;
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const categoryId =
    body.categoryId == null
      ? null
      : typeof body.categoryId === "number" &&
          Number.isInteger(body.categoryId) &&
          body.categoryId > 0
        ? body.categoryId
        : undefined;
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
  if (categoryId === undefined) {
    return NextResponse.json({ error: "Kategori tidak valid." }, { status: 400 });
  }

  try {
    const db = requireDb();
    if (categoryId !== null) {
      const [category] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, categoryId))
        .limit(1);
      if (!category) {
        return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 400 });
      }
    }

    const [created] = await db
      .insert(certificates)
      .values({
        title,
        titleEn,
        description,
        descriptionEn,
        image,
        categoryId,
        sortOrder,
        isVisible,
      })
      .returning();

    revalidateTag(CACHE_TAGS.certificates);
    revalidatePath("/certificates");
    return NextResponse.json({ certificate: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat sertifikat.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
