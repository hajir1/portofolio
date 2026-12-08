ALTER TABLE "certificates" ADD COLUMN "title_en" text;--> statement-breakpoint
ALTER TABLE "certificates" ADD COLUMN "description_en" text;--> statement-breakpoint
ALTER TABLE "certificates" ADD COLUMN "category_id" integer;--> statement-breakpoint
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;