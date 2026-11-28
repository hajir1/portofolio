import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireDb } from "@/db";
import { projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { CACHE_TAGS, getProjectByIdAdmin } from "@/lib/queries";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const project = await getProjectByIdAdmin(projectId);
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const updates: Partial<typeof projects.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (typeof body.title === "string" && body.title.trim()) {
    updates.title = body.title.trim();
  }
  if ("titleEn" in body) {
    updates.titleEn =
      typeof body.titleEn === "string" && body.titleEn.trim()
        ? body.titleEn.trim()
        : null;
  }
  if (typeof body.category === "string" && body.category.trim()) {
    updates.category = body.category.trim();
  }
  if (typeof body.stack === "string" && body.stack.trim()) {
    updates.stack = body.stack.trim();
  }
  if (typeof body.summary === "string" && body.summary.trim()) {
    updates.summary = body.summary.trim();
  }
  if ("summaryEn" in body) {
    updates.summaryEn =
      typeof body.summaryEn === "string" && body.summaryEn.trim()
        ? body.summaryEn.trim()
        : null;
  }
  if (typeof body.url === "string" && body.url.trim()) {
    updates.url = body.url.trim();
  }
  if (typeof body.ctaLabel === "string" && body.ctaLabel.trim()) {
    updates.ctaLabel = body.ctaLabel.trim();
  }
  if ("displayDomain" in body) {
    updates.displayDomain =
      typeof body.displayDomain === "string" && body.displayDomain.trim()
        ? body.displayDomain.trim()
        : null;
  }
  if ("coverUrl" in body) {
    updates.coverUrl =
      typeof body.coverUrl === "string" && body.coverUrl.trim()
        ? body.coverUrl.trim()
        : null;
  }
  if (typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)) {
    updates.sortOrder = body.sortOrder;
  }
  if (typeof body.isVisible === "boolean") {
    updates.isVisible = body.isVisible;
  }
  if (typeof body.isFeatured === "boolean") {
    updates.isFeatured = body.isFeatured;
  }

  const db = requireDb();
  const [updated] = await db
    .update(projects)
    .set(updates)
    .where(eq(projects.id, projectId))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  }

  revalidateTag(CACHE_TAGS.projects);
  revalidatePath("/");
  revalidatePath("/works");

  return NextResponse.json({ project: updated });
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const db = requireDb();
  const [deleted] = await db
    .delete(projects)
    .where(eq(projects.id, projectId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  }

  revalidateTag(CACHE_TAGS.projects);
  revalidatePath("/");
  revalidatePath("/works");

  return NextResponse.json({ ok: true });
}
