CREATE TYPE "public"."academy_kind" AS ENUM('language_academy', 'union', 'center', 'institute');--> statement-breakpoint
CREATE TABLE "academies" (
	"slug" text PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"name_en" text NOT NULL,
	"city" text NOT NULL,
	"city_en" text NOT NULL,
	"country" text NOT NULL,
	"country_en" text NOT NULL,
	"type" "academy_kind" NOT NULL,
	"founded" integer,
	"description_ar" text NOT NULL,
	"description_en" text NOT NULL,
	"website" text,
	"lat" double precision,
	"lng" double precision,
	"coord_source" text,
	"coord_verified" boolean DEFAULT false NOT NULL,
	"source_urls" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"address_ar" text,
	"address_en" text
);
--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "lat" double precision;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "lng" double precision;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "academy_id" text;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_academy_id_academies_slug_fk" FOREIGN KEY ("academy_id") REFERENCES "public"."academies"("slug") ON DELETE set null ON UPDATE no action;