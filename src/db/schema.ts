import {
  doublePrecision,
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  uniqueIndex,
  index,
  pgEnum,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
export const users = pgTable("users", {
  id: text().primaryKey(),
  email: text().notNull().unique(),
  githubId: text().unique(),
  username: text().notNull().unique(),
  password: text().notNull(),
  role: text().notNull().default("user"),
  name: text().notNull().default(""),
  bio: text().notNull().default(""),
  avatarUrl: text(),
  disabled: boolean().notNull().default(false),
});
export const githubLinks = pgTable("github_links", {
  tokenHash: text().primaryKey(),
  userId: text()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  githubId: text().notNull(),
  expiresAt: timestamp().notNull(),
});
export const items = pgTable(
  "items",
  {
    id: text().primaryKey(),
    owner: text().notNull(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    titleEn: text(),
    description: text().notNull(),
    descriptionEn: text(),
    kind: text().notNull().default("service"),
    category: text().notNull(),
    url: text().notNull(),
    license: text().notNull(),
    readme: text().notNull().default(""),
    readmeEn: text(),
    search: text().notNull(),
    status: text().notNull().default("pending_review"),
    tags: jsonb().$type<string[]>().notNull().default([]),
    badges: jsonb().$type<string[]>().notNull().default([]),
    dialects: jsonb().$type<string[]>().notNull().default([]),
    metadata: jsonb().$type<Record<string, unknown>>().notNull().default({}),
    featured: boolean().default(false),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp().defaultNow().notNull(),
  },
  (t) => [
    index("items_public_kind_idx").on(t.status, t.kind, t.category),
    index("items_owner_idx").on(t.owner),
    index("items_updated_idx").on(t.updatedAt),
  ],
);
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

export const eventStatus = pgEnum("event_status", [
  "pending",
  "published",
  "hidden",
]);
export const sourceKind = pgEnum("source_kind", ["rss", "ical", "jsonld"]);
export const deploymentStatus = pgEnum("deployment_status", [
  "queued",
  "pending_manual",
  "building",
  "running",
  "failed",
]);
export const deploymentSource = pgEnum("deployment_source", ["git", "docker"]);
const timestamps = {
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp().defaultNow().notNull(),
};
export const organizations = pgTable("organizations", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  description: text().notNull().default(""),
  createdBy: text().references(() => users.id, { onDelete: "set null" }),
  ...timestamps,
});
export const organizationMembers = pgTable(
  "organization_members",
  {
    organizationId: text()
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text().notNull().default("member"),
  },
  (t) => [
    uniqueIndex("organization_member_unique").on(t.organizationId, t.userId),
    index("member_user_idx").on(t.userId),
  ],
);
export const eventSources = pgTable(
  "event_sources",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    kind: sourceKind().notNull(),
    url: text().notNull(),
    enabled: boolean().notNull().default(false),
    trusted: boolean().notNull().default(false),
    note: text().notNull().default(""),
    etag: text(),
    lastModified: text(),
    lastRunAt: timestamp(),
    lastStatus: text(),
    ...timestamps,
  },
  (t) => [index("source_enabled_idx").on(t.enabled)],
);
export const academyKind = pgEnum("academy_kind", [
  "language_academy",
  "union",
  "center",
  "institute",
  "university",
  "research",
  "tech",
  "award",
  "conference",
]);
export const academies = pgTable("academies", {
  slug: text().primaryKey(),
  nameAr: text().notNull(),
  nameEn: text().notNull(),
  city: text().notNull(),
  cityEn: text().notNull(),
  country: text().notNull(),
  countryEn: text().notNull(),
  type: academyKind().notNull(),
  founded: integer(),
  descriptionAr: text().notNull(),
  descriptionEn: text().notNull(),
  website: text(),
  lat: doublePrecision(),
  lng: doublePrecision(),
  coordSource: text(),
  coordVerified: boolean().notNull().default(false),
  sourceUrls: jsonb().$type<string[]>().notNull().default([]),
  addressAr: text(),
  addressEn: text(),
});
export const events = pgTable(
  "events",
  {
    id: text().primaryKey(),
    lat: doublePrecision(),
    lng: doublePrecision(),
    academyId: text().references(() => academies.slug, {
      onDelete: "set null",
    }),
    title: text().notNull(),
    titleEn: text(),
    description: text().notNull().default(""),
    descriptionEn: text(),
    type: text().notNull().default("conference"),
    startsAt: timestamp({ withTimezone: true }).notNull(),
    endsAt: timestamp({ withTimezone: true }),
    timezone: text().notNull().default("UTC"),
    online: boolean().notNull().default(false),
    venue: text().notNull().default(""),
    city: text().notNull().default(""),
    country: text().notNull().default(""),
    url: text().notNull().default(""),
    sourceId: text().references(() => eventSources.id, {
      onDelete: "set null",
    }),
    sourceUrl: text(),
    dedupeHash: text().notNull().unique(),
    imported: boolean().notNull().default(false),
    isExample: boolean().notNull().default(false),
    status: eventStatus().notNull().default("pending"),
    createdBy: text().references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    index("events_status_start_idx").on(t.status, t.startsAt),
    index("events_location_idx").on(t.country, t.city),
    index("events_type_idx").on(t.type),
    index("events_url_idx").on(t.url),
  ],
);
export const articles = pgTable(
  "articles",
  {
    id: text().primaryKey(),
    slug: text().notNull(),
    language: text().notNull(),
    title: text().notNull(),
    description: text().notNull().default(""),
    body: text().notNull(),
    category: text().notNull().default(""),
    author: text().notNull().default(""),
    coverUrl: text(),
    status: text().notNull().default("draft"),
    translationOf: text().references((): AnyPgColumn => articles.id, {
      onDelete: "set null",
    }),
    publishedAt: timestamp(),
    createdBy: text().references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("article_language_slug_unique").on(t.language, t.slug),
    index("articles_public_idx").on(t.status, t.language, t.publishedAt),
    index("article_translation_idx").on(t.translationOf),
  ],
);
export const deployments = pgTable(
  "deployments",
  {
    id: text().primaryKey(),
    itemId: text()
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    createdBy: text().references(() => users.id, { onDelete: "set null" }),
    provider: text().notNull().default("manual"),
    source: deploymentSource().notNull(),
    repoUrl: text(),
    branch: text().notNull().default("main"),
    image: text(),
    port: integer().notNull().default(3000),
    dockerfilePath: text().notNull().default("/Dockerfile"),
    status: deploymentStatus().notNull().default("queued"),
    externalId: text(),
    liveUrl: text(),
    log: text().notNull().default(""),
    ...timestamps,
  },
  (t) => [
    index("deployment_status_idx").on(t.status),
    index("deployment_user_idx").on(t.createdBy),
    index("deployment_item_idx").on(t.itemId),
  ],
);
export const deploymentHistory = pgTable(
  "deployment_history",
  {
    id: text().primaryKey(),
    deploymentId: text()
      .notNull()
      .references(() => deployments.id, { onDelete: "cascade" }),
    status: deploymentStatus().notNull(),
    createdAt: timestamp().defaultNow().notNull(),
  },
  (t) => [index("deployment_history_idx").on(t.deploymentId, t.createdAt)],
);
export const reports = pgTable(
  "reports",
  {
    id: text().primaryKey(),
    itemId: text()
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    createdBy: text().references(() => users.id, { onDelete: "set null" }),
    reason: text().notNull(),
    status: text().notNull().default("pending"),
    ...timestamps,
  },
  (t) => [index("reports_status_idx").on(t.status)],
);
export const inviteCodes = pgTable("invite_codes", {
  id: text().primaryKey(),
  codeHash: text().notNull().unique(),
  label: text().notNull().default(""),
  createdBy: text().references(() => users.id, { onDelete: "set null" }),
  usedBy: text().references(() => users.id, { onDelete: "set null" }),
  usedAt: timestamp(),
  expiresAt: timestamp(),
  revoked: boolean().notNull().default(false),
  createdAt: timestamp().defaultNow().notNull(),
});

export const authIdentities = pgTable(
  "auth_identities",
  {
    id: text().primaryKey(),
    provider: text().notNull(),
    subject: text().notNull(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    email: text().notNull(),
    emailVerified: boolean().notNull(),
    isPrivateRelay: boolean().notNull().default(false),
    createdAt: timestamp().notNull().defaultNow(),
    lastLoginAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("auth_identity_provider_subject").on(t.provider, t.subject),
  ],
);
// One-time password reset links issued by an administrator. Only the SHA-256
// of the token is stored; the raw token exists only in the link itself.
export const passwordResets = pgTable(
  "password_resets",
  {
    tokenHash: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdBy: text().references(() => users.id, { onDelete: "set null" }),
    expiresAt: timestamp().notNull(),
    usedAt: timestamp(),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [index("password_resets_user_idx").on(t.userId)],
);
export const pendingAuthLinks = pgTable("pending_auth_links", {
  tokenHash: text().primaryKey(),
  provider: text().notNull(),
  subject: text().notNull(),
  email: text().notNull(),
  isPrivateRelay: boolean().notNull(),
  userId: text()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp().notNull(),
});
