import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { CACHE_TAGS, getAllProjectsAdmin } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getAllProjectsAdmin();
  return NextResponse.json({ projects: data });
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
  const titleEn =
    typeof body.titleEn === "string" && body.titleEn.trim()
      ? body.titleEn.trim()
      : null;
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const stack = typeof body.stack === "string" ? body.stack.trim() : "";
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const summaryEn =
    typeof body.summaryEn === "string" && body.summaryEn.trim()
      ? body.summaryEn.trim()
      : null;
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const ctaLabel =
    typeof body.ctaLabel === "string" && body.ctaLabel.trim()
      ? body.ctaLabel.trim()
      : "Kunjungi";
  const displayDomain =
    typeof body.displayDomain === "string" && body.displayDomain.trim()
      ? body.displayDomain.trim()
      : null;
  const coverUrl =
    typeof body.coverUrl === "string" && body.coverUrl.trim()
      ? body.coverUrl.trim()
      : null;
  const sortOrder =
    typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
      ? body.sortOrder
      : 0;
  const isVisible = typeof body.isVisible === "boolean" ? body.isVisible : true;
  const isFeatured = typeof body.isFeatured === "boolean" ? body.isFeatured : true;

  if (!title || !category || !stack || !summary || !url) {
    return NextResponse.json(
      { error: "Judul, kategori, stack, ringkasan, dan URL wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const db = requireDb();
    const [created] = await db
      .insert(projects)
      .values({
        title,
        titleEn,
        category,
        stack,
        summary,
        summaryEn,
        url,
        ctaLabel,
        displayDomain,
        coverUrl,
        sortOrder,
        isVisible,
        isFeatured,
      })
      .returning();

    revalidateTag(CACHE_TAGS.projects);
    revalidatePath("/");
    revalidatePath("/works");

    return NextResponse.json({ project: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat proyek.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
