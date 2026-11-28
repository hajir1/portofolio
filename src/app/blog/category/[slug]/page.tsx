import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogListClient } from "@/components/BlogListClient";
import { getPublishedPosts, getVisibleCategories } from "@/lib/queries";

export const revalidate = 3600;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getVisibleCategories();
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    return { title: "Kategori tidak ditemukan" };
  }

  return {
    title: `${category.name} · Blog`,
    description:
      category.description ||
      `Kumpulan artikel kategori ${category.name} oleh Usam Muhazir.`,
  };
}

export default async function BlogCategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const categories = await getVisibleCategories();
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const posts = await getPublishedPosts(slug);

  return (
    <BlogListClient
      posts={posts}
      categories={categories}
      activeCategorySlug={slug}
    />
  );
}
