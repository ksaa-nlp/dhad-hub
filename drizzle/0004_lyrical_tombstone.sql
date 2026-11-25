CREATE TYPE "public"."deployment_source" AS ENUM('git', 'docker');--> statement-breakpoint
CREATE TYPE "public"."deployment_status" AS ENUM('queued', 'pending_manual', 'building', 'running', 'failed');--> statement-breakpoint
CREATE TYPE "public"."event_status" AS ENUM('pending', 'published', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."source_kind" AS ENUM('rss', 'ical', 'jsonld');--> statement-breakpoint
CREATE TABLE "articles" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"language" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"body" text NOT NULL,
	"category" text DEFAULT '' NOT NULL,
	"author" text DEFAULT '' NOT NULL,
	"cover_url" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"translation_of" text,
	"published_at" timestamp,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deployment_history" (
	"id" text PRIMARY KEY NOT NULL,
	"deployment_id" text NOT NULL,
	"status" "deployment_status" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deployments" (
	"id" text PRIMARY KEY NOT NULL,
	"item_id" text NOT NULL,
	"created_by" text,
	"provider" text DEFAULT 'manual' NOT NULL,
	"source" "deployment_source" NOT NULL,
	"repo_url" text,
	"branch" text DEFAULT 'main' NOT NULL,
	"image" text,
	"port" integer DEFAULT 3000 NOT NULL,
	"dockerfile_path" text DEFAULT '/Dockerfile' NOT NULL,
	"status" "deployment_status" DEFAULT 'queued' NOT NULL,
	"external_id" text,
	"live_url" text,
	"log" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"type" text DEFAULT 'conference' NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone,
	"timezone" text DEFAULT 'UTC' NOT NULL,
	"online" boolean DEFAULT false NOT NULL,
	"venue" text DEFAULT '' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"country" text DEFAULT '' NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"source_id" text,
	"source_url" text,
	"dedupe_hash" text NOT NULL,
	"imported" boolean DEFAULT false NOT NULL,
	"is_example" boolean DEFAULT false NOT NULL,
	"status" "event_status" DEFAULT 'pending' NOT NULL,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "events_dedupeHash_unique" UNIQUE("dedupe_hash")
);
--> statement-breakpoint
CREATE TABLE "invite_codes" (
	"id" text PRIMARY KEY NOT NULL,
	"code_hash" text NOT NULL,
	"label" text DEFAULT '' NOT NULL,
	"created_by" text,
	"used_by" text,
	"used_at" timestamp,
	"expires_at" timestamp,
	"revoked" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "invite_codes_codeHash_unique" UNIQUE("code_hash")
);
--> statement-breakpoint
CREATE TABLE "organization_members" (
	"organization_id" text NOT NULL,
	"user_id" text NOT NULL,
	"role" text DEFAULT 'member' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "organizations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" text PRIMARY KEY NOT NULL,
	"item_id" text NOT NULL,
	"created_by" text,
	"reason" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "kind" "source_kind";--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "url" text;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "trusted" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "etag" text;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "last_modified" text;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "last_run_at" timestamp;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "last_status" text;--> statement-breakpoint
ALTER TABLE "event_sources" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "name" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "bio" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar_url" text;--> statement-breakpoint
-- Backfill typed columns before enforcing constraints or dropping the legacy payloads.
UPDATE event_sources SET name=coalesce(data->>'title',id), kind=coalesce(data->>'format','rss')::source_kind,
 url=coalesce(data->>'url',''), enabled=coalesce((data->>'enabled')::boolean,false), trusted=coalesce((data->>'trusted')::boolean,false),
 note=coalesce(data->>'note',''), etag=data->>'etag', last_modified=data->>'modified',
 last_run_at=nullif(data->>'lastChecked','')::timestamp, last_status=data->>'error';
--> statement-breakpoint
ALTER TABLE event_sources ALTER COLUMN name SET NOT NULL, ALTER COLUMN kind SET NOT NULL, ALTER COLUMN url SET NOT NULL;
--> statement-breakpoint
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM records WHERE type NOT IN ('org','article','event','deployment','report','invite')) THEN
 RAISE EXCEPTION 'Unknown legacy record type: migration refuses to discard it'; END IF;
END $$;
--> statement-breakpoint
INSERT INTO organizations(id,slug,name,created_by,created_at)
 SELECT id,coalesce(data->>'slug',replace(id,'org:','')),coalesce(data->>'title',''),(SELECT id FROM users WHERE id=r.owner),created_at FROM records r WHERE type='org';
--> statement-breakpoint
INSERT INTO organization_members(organization_id,user_id,role)
 SELECT DISTINCT r.id,u.id,CASE WHEN u.id=r.owner THEN 'owner' ELSE 'member' END FROM records r
 JOIN LATERAL jsonb_array_elements_text(coalesce(r.data->'members','[]')) m(username) ON true
 JOIN users u ON u.username=m.username WHERE r.type='org';
--> statement-breakpoint
INSERT INTO organization_members(organization_id,user_id,role)
 SELECT r.id,r.owner,'owner' FROM records r WHERE type='org' AND owner IN (SELECT id FROM users) AND NOT EXISTS (SELECT 1 FROM organization_members m WHERE m.organization_id=r.id AND m.user_id=r.owner);
--> statement-breakpoint
INSERT INTO articles(id,slug,language,title,description,body,category,author,cover_url,status,translation_of,published_at,created_by,created_at)
 SELECT id,data->>'slug',data->>'language',data->>'title',coalesce(data->>'description',''),coalesce(data->>'body',''),coalesce(data->>'category',''),coalesce(data->>'author',''),nullif(data->>'cover',''),status,
 nullif(data->>'translationOf',''),CASE WHEN status='published' THEN created_at END,(SELECT id FROM users WHERE id=r.owner),created_at FROM records r WHERE type='article';
--> statement-breakpoint
INSERT INTO events(id,title,description,type,starts_at,ends_at,online,city,country,url,source_id,source_url,dedupe_hash,imported,is_example,status,created_by,created_at)
 SELECT id,data->>'title',coalesce(data->>'description',''),coalesce(data->>'eventType',data->>'type','conference'),(data->>'start')::timestamptz,nullif(data->>'end','')::timestamptz,
 coalesce((data->>'online')::boolean,false),coalesce(data->>'city',''),coalesce(data->>'country',''),coalesce(data->>'url',''),
 (SELECT id FROM event_sources WHERE id=r.data->>'sourceId'),data->>'sourceUrl',id,coalesce((data->>'imported')::boolean,false),coalesce((data->>'isExample')::boolean,false),
 (CASE WHEN status IN ('published','hidden') THEN status ELSE 'pending' END)::event_status,(SELECT id FROM users WHERE id=r.owner),created_at FROM records r WHERE type='event';
--> statement-breakpoint
INSERT INTO deployments(id,item_id,created_by,provider,source,repo_url,branch,image,port,dockerfile_path,status,external_id,live_url,created_at)
 SELECT id,id,(SELECT id FROM users WHERE id=r.owner),CASE WHEN data->>'uuid' IS NULL THEN 'manual' ELSE 'coolify' END,
 (CASE WHEN coalesce(data->>'image','')='' THEN 'git' ELSE 'docker' END)::deployment_source,data->>'repo',coalesce(data->>'branch','main'),data->>'image',coalesce((data->>'port')::int,3000),coalesce(data->>'dockerfile','/Dockerfile'),
 status::deployment_status,data->>'uuid',data->>'url',created_at FROM records r WHERE type='deployment';
--> statement-breakpoint
INSERT INTO deployment_history(id,deployment_id,status,created_at)
 SELECT r.id||':'||n,r.id,(entry->>'status')::deployment_status,(entry->>'at')::timestamp FROM records r
 CROSS JOIN LATERAL jsonb_array_elements(coalesce(data->'timeline','[]')) WITH ORDINALITY t(entry,n) WHERE type='deployment';
--> statement-breakpoint
INSERT INTO reports(id,item_id,created_by,reason,status,created_at)
 SELECT id,data->>'itemId',(SELECT id FROM users WHERE id=r.owner),coalesce(data->>'reason',''),status,created_at FROM records r WHERE type='report';
--> statement-breakpoint
INSERT INTO invite_codes(id,code_hash,label,used_by,used_at,expires_at,revoked,created_at)
 SELECT id,id,coalesce(data->>'label',''),(SELECT id FROM users WHERE id=r.owner),CASE WHEN status='used' THEN created_at END,nullif(data->>'expiresAt','')::timestamp,status='revoked',created_at FROM records r WHERE type='invite';
--> statement-breakpoint
DROP TABLE records;
--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_translation_of_articles_id_fk" FOREIGN KEY ("translation_of") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment_history" ADD CONSTRAINT "deployment_history_deployment_id_deployments_id_fk" FOREIGN KEY ("deployment_id") REFERENCES "public"."deployments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployments" ADD CONSTRAINT "deployments_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployments" ADD CONSTRAINT "deployments_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_source_id_event_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."event_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invite_codes" ADD CONSTRAINT "invite_codes_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invite_codes" ADD CONSTRAINT "invite_codes_used_by_users_id_fk" FOREIGN KEY ("used_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "article_language_slug_unique" ON "articles" USING btree ("language","slug");--> statement-breakpoint
CREATE INDEX "articles_public_idx" ON "articles" USING btree ("status","language","published_at");--> statement-breakpoint
CREATE INDEX "article_translation_idx" ON "articles" USING btree ("translation_of");--> statement-breakpoint
CREATE INDEX "deployment_history_idx" ON "deployment_history" USING btree ("deployment_id","created_at");--> statement-breakpoint
CREATE INDEX "deployment_status_idx" ON "deployments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "deployment_user_idx" ON "deployments" USING btree ("created_by");--> statement-breakpoint
CREATE INDEX "deployment_item_idx" ON "deployments" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "events_status_start_idx" ON "events" USING btree ("status","starts_at");--> statement-breakpoint
CREATE INDEX "events_location_idx" ON "events" USING btree ("country","city");--> statement-breakpoint
CREATE INDEX "events_type_idx" ON "events" USING btree ("type");--> statement-breakpoint
CREATE INDEX "events_url_idx" ON "events" USING btree ("url");--> statement-breakpoint
CREATE UNIQUE INDEX "organization_member_unique" ON "organization_members" USING btree ("organization_id","user_id");--> statement-breakpoint
CREATE INDEX "member_user_idx" ON "organization_members" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "reports_status_idx" ON "reports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "source_enabled_idx" ON "event_sources" USING btree ("enabled");--> statement-breakpoint
ALTER TABLE "event_sources" DROP COLUMN "type";--> statement-breakpoint
ALTER TABLE "event_sources" DROP COLUMN "owner";--> statement-breakpoint
ALTER TABLE "event_sources" DROP COLUMN "data";--> statement-breakpoint
ALTER TABLE "event_sources" DROP COLUMN "status";