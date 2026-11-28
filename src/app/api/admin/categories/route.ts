import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { categories } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { CACHE_TAGS, getAllCategoriesAdmin } from "@/lib/queries";
import { slugify } from "@/lib/slug";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getAllCategoriesAdmin();
  return NextResponse.json({ categories: data });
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

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const nameEn =
    typeof body.nameEn === "string" && body.nameEn.trim()
      ? body.nameEn.trim()
      : null;
  const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
  const slug = slugify(rawSlug || name);
  const description =
    typeof body.description === "string" && body.description.trim()
      ? body.description.trim()
      : null;
  const sortOrder =
    typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
      ? body.sortOrder
      : 0;
  const isVisible = typeof body.isVisible === "boolean" ? body.isVisible : true;

  if (!name || !slug) {
    return NextResponse.json(
      { error: "Nama dan slug kategori wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const db = requireDb();
    const [created] = await db
      .insert(categories)
      .values({
        name,
        nameEn,
        slug,
        description,
        sortOrder,
        isVisible,
      })
      .returning();

    revalidateTag(CACHE_TAGS.categories);
    revalidatePath("/", "layout");
    revalidatePath("/blog");

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat kategori.";
    if (message.toLowerCase().includes("unique")) {
      return NextResponse.json(
        { error: "Slug kategori sudah digunakan." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
