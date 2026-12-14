"use client";

import Link from "next/link";
import type { Category } from "@/db/schema";
import type { PostWithCategory } from "@/lib/queries";
import { PostCard } from "./PostCard";
import { usePreferences } from "./PreferencesProvider";

interface BlogListClientProps {
  posts: PostWithCategory[];
  categories: Category[];
  activeCategorySlug?: string;
}

export function BlogListClient({
  posts,
  categories,
  activeCategorySlug,
}: BlogListClientProps) {
  const { lang, t } = usePreferences();

  const activeCategory = activeCategorySlug
    ? categories.find((c) => c.slug === activeCategorySlug)
    : undefined;

  const headingTitle = activeCategory
    ? lang === "en" && activeCategory.nameEn
      ? activeCategory.nameEn
      : activeCategory.name
    : t.blogTitle;

  const subtitle = activeCategory?.description || t.blogSubtitle;

  return (
    <div className="container">
      <header className="section-block" style={{ paddingTop: 0 }}>
        <h1 className="h-hero">{headingTitle}</h1>
        <p style={{ color:"#000" }} className="text-lead">{subtitle}</p>
      </header>

      <section style={{ paddingTop: "var(--space-6)" }}>
        <nav aria-label="Blog categories" className="category-bar">
          <Link
            href="/blog"
            className={`cat-pill ${!activeCategorySlug ? "active" : ""}`}
          >
            {t.allCategories}
          </Link>
          {categories.map((cat) => {
            const label = lang === "en" && cat.nameEn ? cat.nameEn : cat.name;
            return (
              <Link
                key={cat.id}
                href={`/blog/category/${cat.slug}`}
                className={`cat-pill ${
                  activeCategorySlug === cat.slug ? "active" : ""
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {posts.length === 0 ? (
          <div className="card-subtle">
            <p className="text-sm" style={{ margin: 0 }}>
              {t.emptyPosts}
            </p>
          </div>
        ) : (
          <ul className="post-list">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
