import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { categories, certificates } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/queries";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function getCertificateId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const certificateId = getCertificateId(id);
  if (certificateId === null) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const updates: Partial<typeof certificates.$inferInsert> = {
    updatedAt: new Date(),
  };
  if ("title" in body) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json({ error: "Nama sertifikat wajib diisi." }, { status: 400 });
    }
    updates.title = body.title.trim();
  }
  if ("titleEn" in body) {
    if (body.titleEn !== null && typeof body.titleEn !== "string") {
      return NextResponse.json({ error: "Nama bahasa Inggris tidak valid." }, { status: 400 });
    }
    updates.titleEn =
      typeof body.titleEn === "string" ? body.titleEn.trim() || null : null;
  }
  if ("description" in body) {
    if (typeof body.description !== "string" || !body.description.trim()) {
      return NextResponse.json({ error: "Deskripsi sertifikat wajib diisi." }, { status: 400 });
    }
    updates.description = body.description.trim();
  }
  if ("descriptionEn" in body) {
    if (body.descriptionEn !== null && typeof body.descriptionEn !== "string") {
      return NextResponse.json({ error: "Deskripsi bahasa Inggris tidak valid." }, { status: 400 });
    }
    updates.descriptionEn =
      typeof body.descriptionEn === "string"
        ? body.descriptionEn.trim() || null
        : null;
  }
  if ("image" in body) {
    if (typeof body.image !== "string" || !body.image.trim()) {
      return NextResponse.json({ error: "Gambar sertifikat wajib diisi." }, { status: 400 });
    }
    updates.image = body.image.trim();
  }
  if ("categoryId" in body) {
    if (
      body.categoryId !== null &&
      (typeof body.categoryId !== "number" ||
        !Number.isInteger(body.categoryId) ||
        body.categoryId <= 0)
    ) {
      return NextResponse.json({ error: "Kategori tidak valid." }, { status: 400 });
    }
    updates.categoryId = body.categoryId;
  }
  if (typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)) {
    updates.sortOrder = body.sortOrder;
  }
  if (typeof body.isVisible === "boolean") {
    updates.isVisible = body.isVisible;
  }

  const db = requireDb();
  if (updates.categoryId != null) {
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, updates.categoryId))
      .limit(1);
    if (!category) {
      return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 400 });
    }
  }

  const [updated] = await db
    .update(certificates)
    .set(updates)
    .where(eq(certificates.id, certificateId))
    .returning();
  if (!updated) {
    return NextResponse.json({ error: "Sertifikat tidak ditemukan" }, { status: 404 });
  }

  revalidateTag(CACHE_TAGS.certificates);
  revalidatePath("/certificates");
  return NextResponse.json({ certificate: updated });
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const certificateId = getCertificateId(id);
  if (certificateId === null) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const db = requireDb();
  const [deleted] = await db
    .delete(certificates)
    .where(eq(certificates.id, certificateId))
    .returning();
  if (!deleted) {
    return NextResponse.json({ error: "Sertifikat tidak ditemukan" }, { status: 404 });
  }

  revalidateTag(CACHE_TAGS.certificates);
  revalidatePath("/certificates");
  return NextResponse.json({ ok: true });
}
