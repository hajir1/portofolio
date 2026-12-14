"use client";

import Link from "next/link";
import type { PostWithCategory } from "@/lib/queries";
import { getCoverImageSrc } from "@/lib/cover-image";
import { usePreferences } from "./PreferencesProvider";

export function PostCard({ post }: { post: PostWithCategory }) {
  const { lang, t } = usePreferences();
  const dateObj = post.publishedAt ?? post.createdAt;
  const formattedDate = new Intl.DateTimeFormat(
    lang === "en" ? "en-US" : "id-ID",
    {
      day: "numeric",
      month: "short",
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
    <li className={`post-card ${coverSrc ? "post-card-has-cover" : ""}`}>
      {coverSrc && (
        <Link href={`/blog/${post.slug}`} aria-label={post.title}>
          <img
            src={coverSrc}
            alt={post.title}
            className="post-cover-thumb"
            loading="lazy"
          />
        </Link>
      )}
      <div className="form-stack">
        <div className="post-meta-row">
          <time dateTime={new Date(dateObj).toISOString()}>
            {formattedDate}
          </time>
          <span>·</span>
          <span>
            {post.views.toLocaleString()} {t.viewsLabel}
          </span>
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

        <h3 className="h-card">
          <Link href={`/blog/${post.slug}`} className="post-title-link">
            {post.title}
          </Link>
        </h3>

        <p
          style={{ color: "#000", textAlign: "justify" }}
          className="post-summary"
        >
          {post.summary}
        </p>

        {post.tags.length > 0 && (
          <div className="tag-row">
            {post.tags.map((tag) => (
              <span key={tag} className="badge">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}
