CREATE INDEX "items_public_kind_idx" ON "items" USING btree ("status","kind","category");--> statement-breakpoint
CREATE INDEX "items_owner_idx" ON "items" USING btree ("owner");--> statement-breakpoint
CREATE INDEX "items_updated_idx" ON "items" USING btree ("updated_at");