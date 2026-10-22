-- Move older flexible source records into the dedicated source table, preserving edits.
INSERT INTO event_sources (id, type, owner, data, status, created_at)
SELECT id, type, owner, data, status, created_at FROM records WHERE type = 'event_source'
ON CONFLICT (id) DO NOTHING;
--> statement-breakpoint
DELETE FROM records WHERE type = 'event_source';
