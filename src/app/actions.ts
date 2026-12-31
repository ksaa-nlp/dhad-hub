"use server";
import { db } from "@/db";
import {
  apiKeys,
  deploymentHistory,
  deployments,
  inviteCodes,
  items,
  likes,
  organizationMembers,
  organizations,
  reports,
  users,
} from "@/db/schema";
import { categories } from "@/i18n";
import { currentUser, signIn, signOut } from "@/lib/auth";
import { safeReturnPath } from "@/lib/return-path";
import {
  githubBindingTtlMs,
  githubLinkBindingCookie,
  newGithubBinding,
} from "@/lib/github-link";
import { contentList, saveContent } from "@/lib/content";
import { deployProvider } from "@/lib/deploy/provider";
import { checkExternal, fetchHF } from "@/lib/network";
import { hashKey, newKey, normalizeArabic, site, slugify } from "@/lib/utils";
import {
  completePasswordReset,
  issuePasswordReset,
  passwordProblem,
} from "@/lib/password-reset";
import { hash } from "bcryptjs";
import { and, eq, gt, isNull, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { randomBytes, randomUUID } from "node:crypto";
const value = (f: FormData, k: string) => String(f.get(k) || "").trim();
const formLang = (f: FormData) => (value(f, "lang") === "en" ? "en" : "ar");
export async function login(f: FormData) {
  await signIn("credentials", {
    email: value(f, "email"),
    password: value(f, "password"),
    redirectTo: safeReturnPath(f.get("next"), value(f, "lang")),
  });
}
export async function githubLogin(f: FormData) {
  if (!process.env.AUTH_GITHUB_ID || !process.env.AUTH_GITHUB_SECRET)
    throw new Error("OAuth unavailable");
  const jar = await cookies();
  jar.set("dhad-github-lang", formLang(f), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  // Pre-auth browser nonce the pending GitHub link is bound to.
  jar.set(githubLinkBindingCookie, newGithubBinding(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: githubBindingTtlMs / 1000,
    path: "/",
    secure: (process.env.AUTH_URL || "").startsWith("https:"),
  });
  await signIn("github", {
    redirectTo: safeReturnPath(f.get("next"), formLang(f)),
  });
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
        .from(organizations)
        .where(eq(organizations.slug, username))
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
    const [membership] = await db
      .select()
      .from(organizationMembers)
      .innerJoin(
        organizations,
        eq(organizations.id, organizationMembers.organizationId),
      )
      .where(
        and(
          eq(organizations.slug, selectedOwner),
          eq(organizationMembers.userId, u.id),
        ),
      )
      .limit(1);
    if (!membership) throw new Error("Organization membership required");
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
  let deploymentRecord: typeof deployments.$inferInsert | undefined;
  let url = value(f, "url"),
    license = value(f, "license"),
    readme = value(f, "description"),
    metadata: Record<string, unknown> = {};
  if (kind === "model") {
    const hf = await fetchHF(value(f, "hfId"));
    if (!hf.metadata.fetched)
      throw new Error("Model metadata unavailable; retry later");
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
      .update(inviteCodes)
      .set({ usedBy: u.id, usedAt: new Date() })
      .where(
        and(
          eq(inviteCodes.codeHash, hashKey(invite)),
          isNull(inviteCodes.usedAt),
          eq(inviteCodes.revoked, false),
          or(
            isNull(inviteCodes.expiresAt),
            gt(inviteCodes.expiresAt, new Date()),
          ),
        ),
      )
      .returning();
    if (!claimed) throw new Error("Valid unused invite required");
    let deployment;
    try {
      deployment = await deployProvider().deploy(input);
    } catch {
      await db
        .update(inviteCodes)
        .set({ usedBy: null, usedAt: null })
        .where(eq(inviteCodes.id, claimed.id));
      throw new Error("Deploy request failed");
    }
    deploymentRecord = {
      id,
      itemId: id,
      createdBy: u.id,
      provider: deployment.uuid ? "coolify" : "manual",
      source: input.image ? "docker" : "git",
      repoUrl: input.repo,
      image: input.image,
      branch: input.branch,
      port: input.port,
      dockerfilePath: input.dockerfile,
      status: deployment.status as "queued" | "pending_manual",
      externalId: deployment.uuid,
      liveUrl: deployment.url,
    };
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
  if (deploymentRecord)
    await db.transaction(async (tx) => {
      await tx.insert(deployments).values(deploymentRecord!);
      await tx.insert(deploymentHistory).values({
        id: randomUUID(),
        deploymentId: id,
        status: deploymentRecord!.status!,
      });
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
    await db.insert(reports).values({
      id: randomUUID(),
      createdBy: u.id,
      itemId: id,
      reason: value(f, "reason"),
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
  await db.transaction(async (tx) => {
    await tx.insert(organizations).values({
      id: "org:" + slug,
      slug,
      name: value(f, "title"),
      createdBy: u.id,
    });
    await tx
      .insert(organizationMembers)
      .values({ organizationId: "org:" + slug, userId: u.id, role: "owner" });
  });
  redirect(`/${formLang(f)}/org/${slug}`);
}
export async function manageMember(f: FormData) {
  const u = await currentUser();
  if (!u) redirect(`/${formLang(f)}/login`);
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.slug, value(f, "slug")))
    .limit(1);
  if (!org || (org.createdBy !== u.id && u.role !== "admin"))
    throw new Error("Forbidden");
  const [member] = await db
    .select()
    .from(users)
    .where(eq(users.username, value(f, "username")))
    .limit(1);
  if (!member) throw new Error("User not found");
  if (member.id === org.createdBy && value(f, "operation") === "remove")
    throw new Error("Owner membership required");
  if (value(f, "operation") === "remove")
    await db
      .delete(organizationMembers)
      .where(
        and(
          eq(organizationMembers.organizationId, org.id),
          eq(organizationMembers.userId, member.id),
        ),
      );
  else
    await db
      .insert(organizationMembers)
      .values({ organizationId: org.id, userId: member.id, role: "member" })
      .onConflictDoNothing();
  revalidatePath("/", "layout");
}
export async function generateInvite(f: FormData) {
  const u = await currentUser();
  if (u?.role !== "admin") throw new Error("Forbidden");
  const code = randomBytes(12).toString("hex");
  await db.insert(inviteCodes).values({
    id: randomUUID(),
    codeHash: hashKey(code),
    createdBy: u.id,
    label: value(f, "label"),
  });
  revalidatePath("/", "layout");
  return code;
}
export async function generatePasswordReset(f: FormData) {
  const u = await currentUser();
  if (u?.role !== "admin") throw new Error("Forbidden");
  const [target] = await db
    .select({ id: users.id, disabled: users.disabled })
    .from(users)
    .where(eq(users.id, value(f, "id")));
  if (!target || target.disabled) throw new Error("User not found or disabled");
  const token = await issuePasswordReset(target.id, u.id);
  return `${site()}/${formLang(f)}/reset/${token}`;
}
export async function resetPassword(f: FormData) {
  const lang = formLang(f),
    token = value(f, "token");
  // Not trimmed: spaces are legitimate password characters.
  const password = String(f.get("password") || ""),
    confirm = String(f.get("confirm") || "");
  const back = `/${lang}/reset/${encodeURIComponent(token)}`;
  if (password !== confirm) redirect(`${back}?error=mismatch`);
  if (passwordProblem(password)) redirect(`${back}?error=password`);
  if (!(await completePasswordReset(token, password)))
    redirect(`${back}?error=expired`);
  redirect(`/${lang}/login?reset=1`);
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
      .from(deployments)
      .where(eq(deployments.id, id))
      .limit(1);
    if (!deployment) throw new Error("Deployment not found");
    await db.transaction(async (tx) => {
      await tx
        .update(deployments)
        .set({ status: "running", liveUrl: url.href, updatedAt: new Date() })
        .where(eq(deployments.id, id));
      await tx
        .insert(deploymentHistory)
        .values({ id: randomUUID(), deploymentId: id, status: "running" });
    });
    const [item] = await db.select().from(items).where(eq(items.id, id));
    if (item)
      await db
        .update(items)
        .set({ url: url.href, status: "published" })
        .where(eq(items.id, id));
  } else if (action === "moderate") {
    const type = value(f, "type");
    if (type === "invite")
      await db
        .update(inviteCodes)
        .set({ revoked: value(f, "status") === "revoked" })
        .where(eq(inviteCodes.id, id));
    else if (type === "report")
      await db
        .update(reports)
        .set({ status: value(f, "status"), updatedAt: new Date() })
        .where(eq(reports.id, id));
    else throw new Error("Invalid moderation type");
  } else if (["article", "event", "event_source"].includes(action)) {
    const existing = id
      ? (await contentList(action, { id, limit: 1 }))[0]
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
    await saveContent(
      action,
      id || randomUUID(),
      data,
      value(f, "status") || "draft",
      u.id,
    );
  }
  revalidatePath("/", "layout");
}

export async function socialLogin(f: FormData) {
  const provider = value(f, "provider");
  const { providerEnabled } = await import("@/lib/oauth-config");
  if (
    (provider !== "google" && provider !== "apple") ||
    !providerEnabled(provider)
  )
    throw new Error("OAuth unavailable");
  const { cookies } = await import("next/headers");
  const { newSocialBinding, socialBindingTtlMs, socialLinkBindingCookie } =
    await import("@/lib/oauth-identities");
  const jar = await cookies();
  // SameSite=None on HTTPS: Apple's form_post callback is a cross-site POST.
  const options = {
    httpOnly: true,
    secure: process.env.AUTH_URL?.startsWith("https://") || false,
    sameSite: process.env.AUTH_URL?.startsWith("https://") ? "none" : "lax",
    path: "/",
    maxAge: 900,
  } as const;
  jar.set("oauth-lang", formLang(f), options);
  // Pre-auth browser nonce, set before the redirect to the provider.
  jar.set(socialLinkBindingCookie, newSocialBinding(), {
    ...options,
    maxAge: socialBindingTtlMs / 1000,
  });
  await signIn(provider, {
    redirectTo: safeReturnPath(f.get("next"), formLang(f)),
  });
}
export async function confirmOAuthLink(f: FormData) {
  const { cookies } = await import("next/headers");
  const token = (await cookies()).get("oauth-link")?.value || "";
  try {
    await signIn("oauth-link", {
      token,
      password: String(f.get("password") || ""),
      redirectTo: `/${formLang(f)}/settings`,
    });
  } catch (error) {
    const { AuthError } = await import("next-auth");
    if (!(error instanceof AuthError)) throw error;
    redirect(`/${formLang(f)}/login/link?error=1`);
  }
}
