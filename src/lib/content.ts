// Presentation adapters keep the existing cards independent of storage column names.
import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  lte,
  ne,
  or,
  type SQL,
} from "drizzle-orm";
import { db, sql } from "../db";
import {
  articles,
  events,
  eventSources,
  inviteCodes,
  reports,
} from "../db/schema";
export type Content = {
  id: string;
  type: string;
  owner: string | null;
  status: string;
  createdAt: Date;
  data: Record<string, any>;
};
export type Filters = Partial<
  Record<
    | "status"
    | "language"
    | "slug"
    | "id"
    | "exclude"
    | "translation"
    | "page"
    | "from"
    | "to"
    | "owner"
    | "type"
    | "mode"
    | "city"
    | "country"
    | "member",
    string
  >
> & { limit?: number; offset?: number };
export const offsetFor = (page?: string, size = 24) =>
  (Math.max(1, Math.min(100000, Number(page) || 1)) - 1) * size;
export async function contentList(
  type: string,
  p: Filters = {},
): Promise<Content[]> {
  const limit = Math.min(1000, Number(p.limit) || 24),
    offset = Number(p.offset) || offsetFor(p.page);
  if (type === "article") {
    const where: (SQL | undefined)[] = [
      p.status ? eq(articles.status, p.status) : undefined,
      p.language ? eq(articles.language, p.language) : undefined,
      p.slug ? eq(articles.slug, p.slug) : undefined,
      p.id ? eq(articles.id, p.id) : undefined,
      p.exclude ? ne(articles.id, p.exclude) : undefined,
    ];
    if (p.translation)
      where.push(
        or(
          eq(articles.id, p.translation),
          eq(articles.translationOf, p.translation),
        ),
      );
    return (
      await db
        .select()
        .from(articles)
        .where(and(...where))
        .orderBy(desc(articles.publishedAt), asc(articles.id))
        .limit(limit)
        .offset(offset)
    ).map((a) => ({
      id: a.id,
      type,
      owner: a.createdBy,
      status: a.status,
      createdAt: a.publishedAt || a.createdAt,
      data: { ...a, cover: a.coverUrl },
    }));
  }
  if (type === "event") {
    const validDate = (v?: string) =>
      v && Number.isFinite(Date.parse(v)) ? new Date(v) : undefined;
    const from = validDate(p.from),
      to = validDate(p.to);
    return (
      await db
        .select()
        .from(events)
        .where(
          and(
            p.status ? eq(events.status, p.status as "published") : undefined,
            p.id ? eq(events.id, p.id) : undefined,
            p.owner ? eq(events.createdBy, p.owner) : undefined,
            p.type ? eq(events.type, p.type) : undefined,
            p.mode ? eq(events.online, p.mode === "online") : undefined,
            p.city ? ilike(events.city, `%${p.city}%`) : undefined,
            p.country ? ilike(events.country, `%${p.country}%`) : undefined,
            from ? gte(events.startsAt, from) : undefined,
            to ? lte(events.startsAt, to) : undefined,
          ),
        )
        .orderBy(asc(events.startsAt), asc(events.id))
        .limit(limit)
        .offset(offset)
    ).map((e) => ({
      id: e.id,
      type,
      owner: e.createdBy,
      status: e.status,
      createdAt: e.createdAt,
      data: {
        ...e,
        start: e.startsAt.toISOString(),
        end: e.endsAt?.toISOString(),
        eventType: e.type,
      },
    }));
  }
  if (type === "event_source")
    return (
      await db
        .select()
        .from(eventSources)
        .where(p.id ? eq(eventSources.id, p.id) : undefined)
        .orderBy(asc(eventSources.id))
        .limit(limit)
        .offset(offset)
    ).map((s) => ({
      id: s.id,
      type,
      owner: null,
      status: s.enabled ? "published" : "draft",
      createdAt: s.createdAt,
      data: { ...s, title: s.name, format: s.kind, error: s.lastStatus },
    }));
  if (type === "org") {
    const rows =
      await sql`select o.*, coalesce((select json_agg(u.username) from organization_members m join users u on u.id=m.user_id where m.organization_id=o.id),'[]') members
    from organizations o
    where (${p.id || ""}='' or o.id=${p.id || ""})
    and (${p.member || ""}='' or exists(select 1 from organization_members m where m.organization_id=o.id and m.user_id=${p.member || ""})) order by o.slug
    limit ${limit}
    offset ${offset}`;
    return rows.map((o) => ({
      id: o.id,
      type,
      owner: o.created_by,
      status: "published",
      createdAt: o.created_at,
      data: { slug: o.slug, title: o.name, members: o.members },
    }));
  }
  if (type === "deployment") {
    const rows =
      await sql`select d.*,i.title,i.title_en,i.owner as item_owner,i.slug,(select coalesce(json_agg(json_build_object('status',h.status,'at',h.created_at) order by h.created_at),'[]') from deployment_history h where h.deployment_id=d.id) timeline
    from deployments d join items i on i.id=d.item_id
    where (${p.id || ""}='' or d.id=${p.id || ""})
    and (${p.owner || ""}='' or d.created_by=${p.owner || ""}) order by d.created_at desc
    limit ${limit}
    offset ${offset}`;
    return rows.map((d) => ({
      id: d.id,
      type,
      owner: d.created_by,
      status: d.status,
      createdAt: d.created_at,
      data: {
        title: d.title,
        titleEn: d.title_en,
        itemOwner: d.item_owner,
        slug: d.slug,
        source: d.source,
        branch: d.branch,
        port: d.port,
        provider: d.provider,
        url: d.live_url,
        uuid: d.external_id,
        repo: d.repo_url,
        image: d.image,
        timeline: d.timeline,
        log: d.log,
      },
    }));
  }
  if (type === "report")
    return (
      await db
        .select()
        .from(reports)
        .orderBy(desc(reports.createdAt))
        .limit(limit)
        .offset(offset)
    ).map((r) => ({
      id: r.id,
      type,
      owner: r.createdBy,
      status: r.status,
      createdAt: r.createdAt,
      data: { itemId: r.itemId, reason: r.reason },
    }));
  if (type === "invite")
    return (
      await db
        .select()
        .from(inviteCodes)
        .orderBy(desc(inviteCodes.createdAt))
        .limit(limit)
        .offset(offset)
    ).map((i) => ({
      id: i.id,
      type,
      owner: i.usedBy,
      status: i.revoked ? "revoked" : i.usedAt ? "used" : "unused",
      createdAt: i.createdAt,
      data: { label: i.label, expiresAt: i.expiresAt },
    }));
  return [];
}
export const publicContent = (type: string, p: Filters = {}) =>
  contentList(type, { ...p, status: "published" });
export async function saveContent(
  type: string,
  id: string,
  data: Record<string, any>,
  status: string,
  owner?: string,
) {
  if (type === "article") {
    const row = {
      slug: data.slug,
      language: data.language,
      title: data.title,
      titleEn: data.titleEn || null,
      descriptionEn: data.descriptionEn || null,
      description: data.description || "",
      body: data.body,
      category: data.category || "",
      author: data.author || "",
      coverUrl: data.cover || null,
      translationOf: data.translationOf || null,
      status,
      publishedAt: status === "published" ? new Date() : null,
      updatedAt: new Date(),
    };
    await db
      .insert(articles)
      .values({ id, ...row, createdBy: owner })
      .onConflictDoUpdate({ target: articles.id, set: row });
  } else if (type === "event") {
    const row = {
      title: data.title,
      titleEn: data.titleEn || null,
      descriptionEn: data.descriptionEn || null,
      description: data.description || "",
      type: data.eventType || data.type || "conference",
      startsAt: new Date(data.start),
      endsAt: data.end ? new Date(data.end) : null,
      timezone: data.timezone || "UTC",
      venue: data.venue || "",
      online: Boolean(data.online),
      city: data.city || "",
      country: data.country || "",
      url: data.url || "",
      sourceId: data.sourceId || null,
      sourceUrl: data.sourceUrl || null,
      dedupeHash: data.dedupeHash || id,
      imported: Boolean(data.imported),
      isExample: Boolean(data.isExample),
      status: (["published", "hidden"].includes(status)
        ? status
        : "pending") as "pending" | "published" | "hidden",
      updatedAt: new Date(),
    };
    await db
      .insert(events)
      .values({ id, ...row, createdBy: owner })
      .onConflictDoUpdate({ target: events.id, set: row });
  } else if (type === "event_source") {
    const row = {
      name: data.title || data.name || id,
      kind: data.format as "rss" | "ical" | "jsonld",
      url: data.url,
      enabled: Boolean(data.enabled),
      trusted: Boolean(data.trusted),
      note: data.note || "",
      updatedAt: new Date(),
    };
    await db
      .insert(eventSources)
      .values({ id, ...row })
      .onConflictDoUpdate({ target: eventSources.id, set: row });
  }
}
