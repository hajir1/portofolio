import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { categories } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/queries";
import { slugify } from "@/lib/slug";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const catId = Number(id);
  if (!Number.isInteger(catId) || catId <= 0) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const updates: Partial<typeof categories.$inferInsert> = {};

  if (typeof body.name === "string" && body.name.trim()) {
    updates.name = body.name.trim();
  }
  if ("nameEn" in body) {
    updates.nameEn =
      typeof body.nameEn === "string" && body.nameEn.trim()
        ? body.nameEn.trim()
        : null;
  }
  if (typeof body.slug === "string" && body.slug.trim()) {
    updates.slug = slugify(body.slug);
  }
  if ("description" in body) {
    updates.description =
      typeof body.description === "string" && body.description.trim()
        ? body.description.trim()
        : null;
  }
  if (typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)) {
    updates.sortOrder = body.sortOrder;
  }
  if (typeof body.isVisible === "boolean") {
    updates.isVisible = body.isVisible;
  }

  try {
    const db = requireDb();
    const [updated] = await db
      .update(categories)
      .set(updates)
      .where(eq(categories.id, catId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Kategori tidak ditemukan" }, { status: 404 });
    }

    revalidateTag(CACHE_TAGS.categories);
    revalidatePath("/", "layout");
    revalidatePath("/blog");
    revalidatePath(`/blog/category/${updated.slug}`);

    return NextResponse.json({ category: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memperbarui kategori.";
    if (message.toLowerCase().includes("unique")) {
      return NextResponse.json(
        { error: "Slug kategori sudah digunakan." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const catId = Number(id);
  if (!Number.isInteger(catId) || catId <= 0) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const db = requireDb();
  const [deleted] = await db
    .delete(categories)
    .where(eq(categories.id, catId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Kategori tidak ditemukan" }, { status: 404 });
  }

  revalidateTag(CACHE_TAGS.categories);
  revalidateTag(CACHE_TAGS.posts);
  revalidatePath("/", "layout");
  revalidatePath("/blog");

  return NextResponse.json({ ok: true });
}
