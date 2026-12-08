import { and, asc, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db, hasDatabaseUrl, requireDb } from "@/db";
import {
  categories,
  certificates,
  posts,
  projects,
  type Category,
  type Certificate,
  type Post,
  type Project,
} from "@/db/schema";

export interface PostWithCategory extends Post {
  category: Category | null;
}

export interface CertificateWithCategory extends Certificate {
  category: Category | null;
}

export const CACHE_TAGS = {
  posts: "blog-posts",
  categories: "blog-categories",
  projects: "portfolio-projects",
  certificates: "portfolio-certificates",
} as const;

const getVisibleCategoriesCached = unstable_cache(
  async (): Promise<Category[]> => {
    if (!hasDatabaseUrl() || !db) return [];
    return db
      .select()
      .from(categories)
      .where(eq(categories.isVisible, true))
      .orderBy(asc(categories.sortOrder), asc(categories.id));
  },
  ["visible-categories"],
  { revalidate: 3600, tags: [CACHE_TAGS.categories] }
);

const getPublishedPostsCached = unstable_cache(
  async (categorySlug?: string, limit?: number): Promise<PostWithCategory[]> => {
    if (!hasDatabaseUrl() || !db) return [];

    const conditions = [eq(posts.status, "published")];

    if (categorySlug) {
      const cat = await db
        .select()
        .from(categories)
        .where(and(eq(categories.slug, categorySlug), eq(categories.isVisible, true)))
        .limit(1);

      if (cat.length === 0) return [];
      conditions.push(eq(posts.categoryId, cat[0].id));
    }

    const baseQuery = db
      .select({
        post: posts,
        category: categories,
      })
      .from(posts)
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt));

    const rows = limit ? await baseQuery.limit(limit) : await baseQuery;

    return rows.map((row) => ({
      ...row.post,
      category: row.category,
    }));
  },
  ["published-posts"],
  { revalidate: 3600, tags: [CACHE_TAGS.posts, CACHE_TAGS.categories] }
);

const getPublishedPostBySlugCached = unstable_cache(
  async (slug: string): Promise<PostWithCategory | null> => {
    if (!hasDatabaseUrl() || !db) return null;

    const rows = await db
      .select({
        post: posts,
        category: categories,
      })
      .from(posts)
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
      .limit(1);

    if (rows.length === 0) return null;
    return {
      ...rows[0].post,
      category: rows[0].category,
    };
  },
  ["published-post-by-slug"],
  { revalidate: 3600, tags: [CACHE_TAGS.posts, CACHE_TAGS.categories] }
);

export async function getVisibleCategories(): Promise<Category[]> {
  try {
    return await getVisibleCategoriesCached();
  } catch {
    return [];
  }
}

export async function getPublishedPosts(
  categorySlug?: string,
  limit?: number
): Promise<PostWithCategory[]> {
  try {
    return await getPublishedPostsCached(categorySlug, limit);
  } catch {
    return [];
  }
}

export async function getPublishedPostBySlug(
  slug: string
): Promise<PostWithCategory | null> {
  try {
    return await getPublishedPostBySlugCached(slug);
  } catch {
    return null;
  }
}

/* ---------- Query Admin (tanpa cache agar selalu real-time) ---------- */

export async function getAllCategoriesAdmin(): Promise<Category[]> {
  const database = requireDb();
  return database
    .select()
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.id));
}

export async function getAllPostsAdmin(): Promise<PostWithCategory[]> {
  const database = requireDb();
  const rows = await database
    .select({
      post: posts,
      category: categories,
    })
    .from(posts)
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .orderBy(desc(posts.updatedAt), desc(posts.id));

  return rows.map((row) => ({
    ...row.post,
    category: row.category,
  }));
}

export async function getPostByIdAdmin(id: number): Promise<Post | null> {
  const database = requireDb();
  const rows = await database.select().from(posts).where(eq(posts.id, id)).limit(1);
  return rows[0] ?? null;
}

/* ---------- Query Proyek (Publik ter-cache + Admin real-time) ---------- */

const getVisibleProjectsCached = unstable_cache(
  async (featuredOnly = false): Promise<Project[]> => {
    if (!hasDatabaseUrl() || !db) return [];

    const conditions = [eq(projects.isVisible, true)];
    if (featuredOnly) {
      conditions.push(eq(projects.isFeatured, true));
    }

    return db
      .select()
      .from(projects)
      .where(and(...conditions))
      .orderBy(asc(projects.sortOrder), asc(projects.id));
  },
  ["visible-projects"],
  { revalidate: 3600, tags: [CACHE_TAGS.projects] }
);

export async function getVisibleProjects(
  featuredOnly = false
): Promise<Project[]> {
  try {
    return await getVisibleProjectsCached(featuredOnly);
  } catch {
    return [];
  }
}

export async function getAllProjectsAdmin(): Promise<Project[]> {
  const database = requireDb();
  return database
    .select()
    .from(projects)
    .orderBy(asc(projects.sortOrder), asc(projects.id));
}

export async function getProjectByIdAdmin(id: number): Promise<Project | null> {
  const database = requireDb();
  const rows = await database
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);
  return rows[0] ?? null;
}

const getVisibleCertificatesCached = unstable_cache(
  async (): Promise<CertificateWithCategory[]> => {
    if (!hasDatabaseUrl() || !db) return [];

    const rows = await db
      .select({
        certificate: certificates,
        category: categories,
      })
      .from(certificates)
      .leftJoin(categories, eq(certificates.categoryId, categories.id))
      .where(eq(certificates.isVisible, true))
      .orderBy(asc(certificates.sortOrder), asc(certificates.id));

    return rows.map((row) => ({
      ...row.certificate,
      category: row.category,
    }));
  },
  ["visible-certificates"],
  {
    revalidate: 3600,
    tags: [CACHE_TAGS.certificates, CACHE_TAGS.categories],
  }
);

export async function getVisibleCertificates(): Promise<CertificateWithCategory[]> {
  try {
    return await getVisibleCertificatesCached();
  } catch {
    return [];
  }
}

export async function getAllCertificatesAdmin(): Promise<Certificate[]> {
  const database = requireDb();
  return database
    .select()
    .from(certificates)
    .orderBy(asc(certificates.sortOrder), asc(certificates.id));
}
