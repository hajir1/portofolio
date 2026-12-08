import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Kategori & Menu Navigasi Blog Dinamis
 * Admin dapat menambah, mengubah, mengurutkan (sortOrder),
 * dan menyembunyikan (isVisible) kategori langsung dari dashboard.
 */
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameEn: text("name_en"),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Artikel Blog
 */
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  summary: text("summary").notNull(),
  content: text("content").notNull(),
  coverUrl: text("cover_url"),
  categoryId: integer("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  tags: text("tags")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  language: text("language").$type<"id" | "en">().notNull().default("id"),
  status: text("status").$type<"draft" | "published">().notNull().default("draft"),
  seoEnabled: boolean("seo_enabled").notNull().default(true),
  views: integer("views").notNull().default(0),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Log deduplikasi kunjungan unik harian per artikel.
 * Mencegah hitung ganda saat refresh tanpa menyimpan IP mentah (menggunakan hash SHA-256).
 */
export const postViewLogs = pgTable(
  "post_view_logs",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    viewerHash: text("viewer_hash").notNull(),
    viewedDate: date("viewed_date").notNull(),
  },
  (table) => [
    uniqueIndex("post_view_unique_idx").on(
      table.postId,
      table.viewerHash,
      table.viewedDate
    ),
  ]
);

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;

/**
 * Proyek Portofolio Dinamis
 * Memungkinkan admin mengaudit, menambah, mengubah, mengurutkan,
 * dan menyembunyikan proyek langsung dari dashboard /admin/projects.
 */
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  titleEn: text("title_en"),
  category: text("category").notNull(),
  stack: text("stack").notNull(),
  summary: text("summary").notNull(),
  summaryEn: text("summary_en"),
  url: text("url").notNull(),
  ctaLabel: text("cta_label").notNull().default("Kunjungi"),
  displayDomain: text("display_domain"),
  coverUrl: text("cover_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  titleEn: text("title_en"),
  description: text("description").notNull(),
  descriptionEn: text("description_en"),
  image: text("image").notNull(),
  categoryId: integer("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Certificate = typeof certificates.$inferSelect;
export type NewCertificate = typeof certificates.$inferInsert;
