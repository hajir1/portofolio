import crypto from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db, hasDatabaseUrl } from "@/db";
import { postViewLogs, posts } from "@/db/schema";

const BOT_UA_PATTERN =
  /(bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|discordbot|twitterbot|linkedinbot|lighthouse|pagespeed|headless|phantom|selenium|puppeteer|playwright|curl|wget|python|httpie|axios|node-fetch|undici|go-http-client|postman)/i;

function isLikelyBot(req: NextRequest): boolean {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || ua.length < 12) return true;
  if (BOT_UA_PATTERN.test(ua)) return true;

  const purpose = req.headers.get("purpose") || req.headers.get("sec-purpose") || "";
  if (purpose.includes("prefetch")) return true;
  if (req.headers.get("x-middleware-prefetch")) return true;

  return false;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "0.0.0.0";
}

export async function POST(req: NextRequest) {
  if (!hasDatabaseUrl() || !db) {
    return NextResponse.json({ views: 0, counted: false });
  }

  let body: { slug?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  if (!slug) {
    return NextResponse.json({ error: "Slug is required" }, { status: 400 });
  }

  const [post] = await db
    .select({ id: posts.id, views: posts.views })
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
    .limit(1);

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  if (isLikelyBot(req)) {
    return NextResponse.json({ views: post.views, counted: false });
  }

  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || "";
  const salt = process.env.VIEW_HASH_SALT || process.env.AUTH_SECRET || "default-view-salt";
  const viewerHash = crypto
    .createHash("sha256")
    .update(`${ip}|${ua}|${salt}`)
    .digest("hex");

  const today = new Date().toISOString().slice(0, 10);

  const inserted = await db
    .insert(postViewLogs)
    .values({
      postId: post.id,
      viewerHash,
      viewedDate: today,
    })
    .onConflictDoNothing({
      target: [postViewLogs.postId, postViewLogs.viewerHash, postViewLogs.viewedDate],
    })
    .returning({ id: postViewLogs.id });

  if (inserted.length === 0) {
    return NextResponse.json({ views: post.views, counted: false });
  }

  const [updated] = await db
    .update(posts)
    .set({ views: sql`${posts.views} + 1` })
    .where(eq(posts.id, post.id))
    .returning({ views: posts.views });

  return NextResponse.json({
    views: updated?.views ?? post.views + 1,
    counted: true,
  });
}
