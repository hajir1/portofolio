import type { MetadataRoute } from "next";
import { getPublishedPosts, getVisibleCategories } from "@/lib/queries";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );

  const [posts, categories] = await Promise.all([
    getPublishedPosts(),
    getVisibleCategories(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date() },
    { url: `${baseUrl}/blog`, lastModified: new Date() },
    { url: `${baseUrl}/works`, lastModified: new Date() },
    { url: `${baseUrl}/certificates`, lastModified: new Date() },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${baseUrl}/blog/category/${cat.slug}`,
    lastModified: cat.createdAt,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts
    .filter((post) => post.seoEnabled)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt,
    }));

  return [...staticRoutes, ...categoryRoutes, ...postRoutes];
}
