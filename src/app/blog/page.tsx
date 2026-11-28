import type { Metadata } from "next";
import { BlogListClient } from "@/components/BlogListClient";
import { getPublishedPosts, getVisibleCategories } from "@/lib/queries";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Daftar artikel teknis, catatan kuliah, dan eksplorasi pengembangan web oleh Usam Muhazir.",
};

export default async function BlogIndexPage() {
  const [posts, categories] = await Promise.all([
    getPublishedPosts(),
    getVisibleCategories(),
  ]);

  return <BlogListClient posts={posts} categories={categories} />;
}
