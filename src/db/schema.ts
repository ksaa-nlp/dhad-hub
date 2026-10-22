import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
export const users = pgTable("users", {
  id: text().primaryKey(),
  email: text().notNull().unique(),
  username: text().notNull().unique(),
  password: text().notNull(),
  role: text().notNull().default("user"),
  disabled: boolean().notNull().default(false),
});
export const items = pgTable("items", {
  id: text().primaryKey(),
  owner: text().notNull(),
  slug: text().notNull().unique(),
  title: text().notNull(),
  description: text().notNull(),
  kind: text().notNull().default("service"),
  category: text().notNull(),
  url: text().notNull(),
  license: text().notNull(),
  readme: text().notNull().default(""),
  search: text().notNull(),
  status: text().notNull().default("pending_review"),
  tags: jsonb().$type<string[]>().notNull().default([]),
  badges: jsonb().$type<string[]>().notNull().default([]),
  dialects: jsonb().$type<string[]>().notNull().default([]),
  metadata: jsonb().$type<Record<string, unknown>>().notNull().default({}),
  featured: boolean().default(false),
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp().defaultNow().notNull(),
});
export const likes = pgTable(
  "likes",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemId: text()
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    createdAt: timestamp().defaultNow().notNull(),
  },
  (t) => [uniqueIndex("like_user_item").on(t.userId, t.itemId)],
);
export const records = pgTable("records", {
  id: text().primaryKey(),
  type: text().notNull(),
  owner: text(),
  data: jsonb().$type<Record<string, unknown>>().notNull().default({}),
  status: text().notNull().default("pending"),
  createdAt: timestamp().defaultNow().notNull(),
});
export const apiKeys = pgTable("api_keys", {
  id: text().primaryKey(),
  userId: text()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text().notNull(),
  hash: text().notNull().unique(),
  createdAt: timestamp().defaultNow().notNull(),
});
export const rateLimits = pgTable("rate_limits", {
  id: text().primaryKey(),
  count: integer().notNull(),
  expiresAt: timestamp().notNull(),
});
export const eventSources = pgTable("event_sources", {
  id: text().primaryKey(),
  type: text().notNull().default("event_source"),
  owner: text(),
  data: jsonb().$type<Record<string, unknown>>().notNull().default({}),
  status: text().notNull().default("draft"),
  createdAt: timestamp().defaultNow().notNull(),
});
