CREATE TABLE "event_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text DEFAULT 'event_source' NOT NULL,
	"owner" text,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
