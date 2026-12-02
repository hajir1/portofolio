import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleHeaderClient } from "@/components/ArticleHeaderClient";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { getCoverImageSrc } from "@/lib/cover-image";
import { getPublishedPostBySlug } from "@/lib/queries";

export const revalidate = 3600;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

function toISO(value: Date | string | number | null | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return { title: "Artikel tidak ditemukan" };
  }

  const coverSrc = getCoverImageSrc(post.coverUrl);

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    robots: {
      index: post.seoEnabled,
      follow: post.seoEnabled,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      url: `/blog/${post.slug}`,
      publishedTime: toISO(post.publishedAt ?? post.createdAt),
      images: coverSrc ? [{ url: coverSrc }] : undefined,
      tags: post.tags,
    },
    twitter: {
      card: coverSrc ? "summary_large_image" : "summary",
      title: post.title,
      description: post.summary,
      images: coverSrc ? [coverSrc] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="container-wide">
      <div className="article-reading-width">
        <ArticleHeaderClient post={post} />
        <MarkdownRenderer content={post.content} />
      </div>
    </article>
  );
}