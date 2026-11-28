import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleHeaderClient } from "@/components/ArticleHeaderClient";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { getPublishedPostBySlug } from "@/lib/queries";

export const revalidate = 3600;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return { title: "Artikel tidak ditemukan" };
  }

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      publishedTime: (post.publishedAt ?? post.createdAt).toISOString(),
      images: post.coverUrl ? [{ url: post.coverUrl }] : undefined,
      tags: post.tags,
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
    <article className="container">
      <ArticleHeaderClient post={post} />
      <MarkdownRenderer content={post.content} />
    </article>
  );
}
