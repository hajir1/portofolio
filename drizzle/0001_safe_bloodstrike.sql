CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"title_en" text,
	"category" text NOT NULL,
	"stack" text NOT NULL,
	"summary" text NOT NULL,
	"summary_en" text,
	"url" text NOT NULL,
	"cta_label" text DEFAULT 'Kunjungi' NOT NULL,
	"display_domain" text,
	"cover_url" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"is_featured" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
