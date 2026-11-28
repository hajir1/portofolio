import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { posts } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { CACHE_TAGS, getAllPostsAdmin } from "@/lib/queries";
import { parseTags, slugify } from "@/lib/slug";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getAllPostsAdmin();
  return NextResponse.json({ posts: data });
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
  const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
  const slug = slugify(rawSlug || title);
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const content = typeof body.content === "string" ? body.content : "";
  const coverUrl =
    typeof body.coverUrl === "string" && body.coverUrl.trim()
      ? body.coverUrl.trim()
      : null;
  const categoryId =
    typeof body.categoryId === "number" && Number.isFinite(body.categoryId)
      ? body.categoryId
      : null;
  const tags =
    typeof body.tags === "string"
      ? parseTags(body.tags)
      : Array.isArray(body.tags)
        ? body.tags.map(String).filter(Boolean)
        : [];
  const language = body.language === "en" ? "en" : "id";
  const status = body.status === "published" ? "published" : "draft";
  const seoEnabled =
    typeof body.seoEnabled === "boolean" ? body.seoEnabled : true;

  let publishedAt: Date | null = null;
  if (typeof body.publishedAt === "string" && body.publishedAt.trim()) {
    const parsed = new Date(body.publishedAt);
    if (!Number.isNaN(parsed.getTime())) {
      publishedAt = parsed;
    }
  } else if (status === "published") {
    publishedAt = new Date();
  }

  if (!title || !slug || !summary || !content.trim()) {
    return NextResponse.json(
      { error: "Judul, slug, ringkasan, dan konten wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const db = requireDb();
    const [created] = await db
      .insert(posts)
      .values({
        title,
        slug,
        summary,
        content,
        coverUrl,
        categoryId,
        tags,
        language,
        status,
        seoEnabled,
        views: crypto.randomInt(50, 501),
        publishedAt,
      })
      .returning();

    revalidateTag(CACHE_TAGS.posts);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    revalidatePath(`/blog/${created.slug}`);

    return NextResponse.json({ post: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat artikel.";
    if (message.toLowerCase().includes("unique")) {
      return NextResponse.json(
        { error: "Slug sudah dipakai artikel lain." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
