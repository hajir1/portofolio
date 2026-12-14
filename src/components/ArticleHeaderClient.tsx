"use client";

import Link from "next/link";
import { getCoverImageSrc } from "@/lib/cover-image";
import type { PostWithCategory } from "@/lib/queries";
import { usePreferences } from "./PreferencesProvider";
import { ViewCounter } from "./ViewCounter";

export function ArticleHeaderClient({ post }: { post: PostWithCategory }) {
  const { lang, t } = usePreferences();
  const dateObj = post.publishedAt ?? post.createdAt;
  const formattedDate = new Intl.DateTimeFormat(
    lang === "en" ? "en-US" : "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  ).format(new Date(dateObj));

  const categoryName = post.category
    ? lang === "en" && post.category.nameEn
      ? post.category.nameEn
      : post.category.name
    : null;
  const coverSrc = getCoverImageSrc(post.coverUrl);

  return (
    <header className="article-header">
      <div style={{ marginBottom: "var(--space-4)" }}>
        <Link href="/blog" className="text-sm">
          ← {t.backToBlog}
        </Link>
      </div>

      <div className="post-meta-row" style={{ marginBottom: "var(--space-3)" }}>
        <span>
          {t.publishedOn}{" "}
          <time dateTime={new Date(dateObj).toISOString()}>
            {formattedDate}
          </time>
        </span>
        <span>·</span>
        <ViewCounter slug={post.slug} initialViews={post.views} track />
        {categoryName && post.category && (
          <>
            <span>·</span>
            <Link
              href={`/blog/category/${post.category.slug}`}
              className="badge"
            >
              {categoryName}
            </Link>
          </>
        )}
        <span className="badge">{post.language.toUpperCase()}</span>
      </div>

      <h1 className="h-hero" style={{ marginBottom: "var(--space-3)" }}>
        {post.title}
      </h1>
      <p style={{ textAlign: "justify", color:"#000" }} className="text-lead article-summary">
        {post.summary}
      </p>

      {post.tags.length > 0 && (
        <div className="tag-row" style={{ marginTop: "var(--space-4)" }}>
          {post.tags.map((tag) => (
            <span key={tag} className="badge">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {coverSrc && (
        <img src={coverSrc} alt={post.title} className="article-cover" />
      )}
    </header>
  );
}
