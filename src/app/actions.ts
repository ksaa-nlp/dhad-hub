"use server";
import { randomUUID, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  users,
  items,
  records,
  likes,
  apiKeys,
  eventSources,
} from "@/db/schema";
import { currentUser, signIn, signOut } from "@/lib/auth";
import { normalizeArabic, slugify, newKey, hashKey } from "@/lib/utils";
import { checkExternal, fetchHF } from "@/lib/network";
import { categories } from "@/i18n";
import { deployProvider } from "@/lib/deploy/provider";
const value = (f: FormData, k: string) => String(f.get(k) || "").trim();
const formLang = (f: FormData) => (value(f, "lang") === "en" ? "en" : "ar");
export async function login(f: FormData) {
  await signIn("credentials", {
    email: value(f, "email"),
    password: value(f, "password"),
    redirectTo: `/${value(f, "lang") === "en" ? "en" : "ar"}/settings`,
  });
}
export async function githubLogin(f: FormData) {
  if (!process.env.AUTH_GITHUB_ID || !process.env.AUTH_GITHUB_SECRET)
    throw new Error("OAuth unavailable");
  await signIn("github", { redirectTo: `/${formLang(f)}/settings` });
}
export async function logout(f: FormData) {
  await signOut({ redirectTo: `/${formLang(f)}` });
}
export async function register(f: FormData) {
  const email = value(f, "email").toLowerCase(),
    password = value(f, "password"),
    username = slugify(value(f, "username"));
  if (
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
    password.length < 12 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    username.length > 60 ||
    !username
  )
    throw new Error("Valid email, username and 12-character password required");
  if (
    (
      await db
        .select()
        .from(records)
        .where(eq(records.id, "org:" + username))
    ).length
  )
    throw new Error("Username is already reserved by an organization");
  await db.insert(users).values({
    id: randomUUID(),
    email,
    username,
    password: await hash(password, 12),
  });
  redirect(`/${formLang(f)}/login`);
}
export async function submitItem(f: FormData) {
  const u = await currentUser();
  if (!u) redirect(`/${formLang(f)}/login`);
  const selectedOwner = value(f, "owner") || u.username;
  let owner = u.username;
  if (selectedOwner !== u.username) {
    const [org] = await db
      .select()
      .from(records)
      .where(eq(records.id, "org:" + selectedOwner));
    if (
      !org ||
      org.type !== "org" ||
      !Array.isArray(org.data.members) ||
      !org.data.members.includes(u.username)
    )
      throw new Error("Organization membership required");
    owner = selectedOwner;
  }
  const kind = value(f, "kind"),
    id = randomUUID(),
    title = value(f, "title"),
    slug = slugify(title).slice(0, 40) + "-" + id.slice(0, 6);
  if (!title || title.length > 180) throw new Error("Title required");
  if (
    !["external", "model", "hosted"].includes(kind) ||
    !value(f, "description") ||
    value(f, "description").length > 3000 ||
    !categories.some((c) => c[0] === value(f, "category"))
  )
    throw new Error("Invalid submission fields");
  if (
    kind !== "model" &&
    (!value(f, "license") || value(f, "license").length > 150)
  )
    throw new Error("License required");
  let url = value(f, "url"),
    license = value(f, "license"),
    readme = value(f, "description"),
    metadata: Record<string, unknown> = {};
  if (kind === "model") {
    const hf = await fetchHF(value(f, "hfId"));
    if (!hf.metadata.fetched)
      throw new Error("HF metadata unavailable; retry later");
    url = `https://huggingface.co/${hf.id}`;
    readme = hf.readme;
    license = String(
      "license" in hf.metadata ? hf.metadata.license : "unspecified",
    );
    metadata = hf.metadata;
  } else if (kind === "hosted") {
    const invite = value(f, "invite");
    const port = Number(value(f, "port") || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
      throw new Error("Invalid port");
    const input = {
      slug,
      repo: value(f, "repo"),
      image: value(f, "image"),
      branch: value(f, "branch") || "main",
      port,
      dockerfile: value(f, "dockerfile") || "/Dockerfile",
    };
    if (!input.repo && !input.image)
      throw new Error("Repository or image required");
    if (
      input.repo &&
      !/^https:\/\/(github.com|gitlab.com)\/[\w./-]+$/.test(input.repo)
    )
      throw new Error("Public GitHub/GitLab HTTPS repository required");
    const [claimed] = await db
      .update(records)
      .set({ status: "used", owner: u.id })
      .where(
        and(
          eq(records.type, "invite"),
          eq(records.id, hashKey(invite)),
          eq(records.status, "unused"),
        ),
      )
      .returning();
    if (!claimed) throw new Error("Valid unused invite required");
    let deployment;
    try {
      deployment = await deployProvider().deploy(input);
    } catch {
      await db
        .update(records)
        .set({ status: "unused", owner: null })
        .where(eq(records.id, claimed.id));
      throw new Error("Deploy request failed");
    }
    await db.insert(records).values({
      id,
      type: "deployment",
      owner: u.id,
      status: deployment.status,
      data: {
        ...input,
        ...deployment,
        title,
        timeline: [{ status: deployment.status, at: new Date().toISOString() }],
      },
    });
    url = deployment.url || "";
    metadata = { deploymentId: id };
  } else {
    const result = await checkExternal(url, license);
    if (!result.reachable) throw new Error("URL not reachable");
    metadata = { ...result, logoUrl: value(f, "logo") };
  }
  await db.insert(items).values({
    id,
    owner,
    slug,
    title,
    description: value(f, "description"),
    kind: kind === "hosted" ? "hosted" : kind === "model" ? "model" : "service",
    category: value(f, "category") || "models",
    url,
    license: license || "unspecified",
    readme,
    search: normalizeArabic(
      `${title} ${value(f, "description")} ${JSON.stringify(metadata)}`,
    ),
    metadata,
    dialects: f.getAll("dialects").map(String),
  });
  redirect(
    kind === "hosted"
      ? `/${formLang(f)}/deployments/${id}`
      : `/${formLang(f)}/settings?submitted=1`,
  );
}
export async function interact(f: FormData) {
  const u = await currentUser();
  if (!u) redirect(`/${formLang(f)}/login`);
  const id = value(f, "id");
  const [target] = await db
    .select()
    .from(items)
    .where(and(eq(items.id, id), eq(items.status, "published")));
  if (!target) throw new Error("Item not found");
  if (value(f, "action") === "like") {
    const lid = `${u.id}:${id}`;
    const old = await db.select().from(likes).where(eq(likes.id, lid));
    if (old.length) await db.delete(likes).where(eq(likes.id, lid));
    else
      await db
        .insert(likes)
        .values({ id: lid, userId: u.id, itemId: id })
        .onConflictDoNothing();
  } else
    await db.insert(records).values({
      id: randomUUID(),
      type: "report",
      owner: u.id,
      data: { itemId: id, reason: value(f, "reason") },
    });
  revalidatePath("/", "layout");
}
export async function createApiKey(f: FormData) {
  const u = await currentUser();
  if (!u) redirect(`/${formLang(f)}/login`);
  const key = newKey();
  await db.insert(apiKeys).values({
    id: randomUUID(),
    userId: u.id,
    name: value(f, "name") || "API",
    hash: key.hash,
  });
  revalidatePath("/", "layout");
  return key.key;
}
export async function revokeKey(f: FormData) {
  const u = await currentUser();
  if (!u) redirect(`/${formLang(f)}/login`);
  await db
    .delete(apiKeys)
    .where(and(eq(apiKeys.id, value(f, "id")), eq(apiKeys.userId, u.id)));
  revalidatePath("/", "layout");
}
export async function createOrg(f: FormData) {
  const u = await currentUser();
  if (!u) redirect(`/${formLang(f)}/login`);
  const slug = slugify(value(f, "slug"));
  if (!slug || slug.length > 60)
    throw new Error("Slug required (maximum 60 characters)");
  if ((await db.select().from(users).where(eq(users.username, slug))).length)
    throw new Error("Organization slug is already a username");
  await db.insert(records).values({
    id: "org:" + slug,
    type: "org",
    owner: u.id,
    status: "published",
    data: { slug, title: value(f, "title"), members: [u.username] },
  });
  redirect(`/${formLang(f)}/org/${slug}`);
}
export async function manageMember(f: FormData) {
  const u = await currentUser();
  if (!u) redirect(`/${formLang(f)}/login`);
  const [org] = await db
    .select()
    .from(records)
    .where(
      and(eq(records.type, "org"), eq(records.id, "org:" + value(f, "slug"))),
    );
  if (!org || (org.owner !== u.id && u.role !== "admin"))
    throw new Error("Forbidden");
  const username = value(f, "username");
  const [member] = await db
    .select()
    .from(users)
    .where(eq(users.username, username));
  if (!member) throw new Error("User not found");
  const members = Array.isArray(org.data.members)
    ? (org.data.members as string[])
    : [];
  if (username === u.username && value(f, "operation") === "remove")
    throw new Error("Owner membership required");
  await db
    .update(records)
    .set({
      data: {
        ...org.data,
        members:
          value(f, "operation") === "remove"
            ? members.filter((m) => m !== username)
            : Array.from(new Set([...members, username])),
      },
    })
    .where(eq(records.id, org.id));
  revalidatePath("/", "layout");
}
export async function generateInvite(f: FormData) {
  const u = await currentUser();
  if (u?.role !== "admin") throw new Error("Forbidden");
  const code = randomBytes(12).toString("hex");
  await db.insert(records).values({
    id: hashKey(code),
    type: "invite",
    status: "unused",
    data: { label: value(f, "label") },
  });
  revalidatePath("/", "layout");
  return code;
}
export async function adminAction(f: FormData) {
  const u = await currentUser();
  if (u?.role !== "admin") throw new Error("Forbidden");
  const action = value(f, "action"),
    id = value(f, "id");
  if (action === "user") {
    if (id === u.id)
      throw new Error("Cannot change your own administrator account");
    await db
      .update(users)
      .set({
        role: value(f, "role") === "admin" ? "admin" : "user",
        disabled: f.has("disabled"),
      })
      .where(eq(users.id, id));
  } else if (action === "item") {
    await db
      .update(items)
      .set({
        status: value(f, "status"),
        featured: f.has("featured"),
        badges: f.getAll("badges").map(String),
        updatedAt: new Date(),
      })
      .where(eq(items.id, id));
  } else if (action === "deployment") {
    const url = new URL(value(f, "url"));
    if (!["http:", "https:"].includes(url.protocol))
      throw new Error("Invalid URL");
    const [deployment] = await db
      .select()
      .from(records)
      .where(and(eq(records.id, id), eq(records.type, "deployment")));
    if (!deployment) throw new Error("Deployment not found");
    await db
      .update(records)
      .set({
        status: "running",
        data: {
          ...deployment.data,
          url: url.href,
          timeline: [
            ...(Array.isArray(deployment.data.timeline)
              ? deployment.data.timeline
              : []),
            { status: "running", at: new Date().toISOString() },
          ],
        },
      })
      .where(eq(records.id, id));
    const [item] = await db.select().from(items).where(eq(items.id, id));
    if (item)
      await db
        .update(items)
        .set({ url: url.href, status: "published" })
        .where(eq(items.id, id));
  } else if (action === "moderate") {
    await db
      .update(records)
      .set({ status: value(f, "status") })
      .where(eq(records.id, id));
  } else if (["article", "event", "event_source"].includes(action)) {
    const table = action === "event_source" ? eventSources : records;
    const existing = id
      ? (await db.select().from(table).where(eq(table.id, id)))[0]
      : null;
    const data: Record<string, unknown> = { ...existing?.data };
    for (const key of [
      "title",
      "slug",
      "description",
      "body",
      "language",
      "category",
      "author",
      "cover",
      "translationOf",
      "start",
      "end",
      "city",
      "country",
      "url",
      "format",
      "eventType",
    ])
      data[key] = value(f, key);
    if (action === "article") {
      if (
        !value(f, "title") ||
        !value(f, "slug") ||
        !value(f, "body") ||
        !["ar", "en"].includes(value(f, "language"))
      )
        throw new Error("Article title, slug, body and language required");
      data.slug = slugify(value(f, "slug"));
      const duplicates = await db
        .select()
        .from(records)
        .where(eq(records.type, "article"));
      if (
        duplicates.some(
          (r) =>
            r.id !== id &&
            r.data.slug === data.slug &&
            r.data.language === data.language,
        )
      )
        throw new Error("Article slug already exists");
    }
    if (action === "event") {
      if (!Number.isFinite(Date.parse(String(data.start))))
        throw new Error("Valid date required");
      for (const key of ["start", "end"])
        if (data[key]) {
          const raw = String(data[key]);
          data[key] = new Date(
            /[Zz]|[+-]\d\d:\d\d$/.test(raw) ? raw : raw + "Z",
          ).toISOString();
        }
      if (data.end && String(data.end) < String(data.start))
        throw new Error("End must follow start");
      data.isExample = f.has("isExample");
      data.online = f.has("online");
      data.imported = existing?.data.imported || false;
    }
    if (action === "event_source") {
      await import("@/lib/network").then((m) => m.publicUrl(String(data.url)));
      data.enabled = f.has("enabled");
      data.trusted = f.has("trusted");
    }
    await db
      .insert(table)
      .values({
        id: id || randomUUID(),
        type: action,
        owner: u.id,
        status: value(f, "status") || "draft",
        data,
      })
      .onConflictDoUpdate({
        target: table.id,
        set: { data, status: value(f, "status") || "draft" },
      });
  }
  revalidatePath("/", "layout");
}
