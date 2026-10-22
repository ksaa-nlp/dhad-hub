import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { items } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { dictionary } from "@/i18n";
import { publicRecords } from "@/lib/queries";
import { skillNames } from "@/lib/skills";
import { site } from "@/lib/utils";
import type { RouteProps } from "@/components/pages/shared";
export async function routeMetadata({ params }: RouteProps): Promise<Metadata> {
  const { lang, path = [] } = await params;
  if (
    path[0] === "skills" &&
    path[1] &&
    !skillNames.includes(path[1] as (typeof skillNames)[number])
  )
    notFound();
  const d = dictionary(lang),
    other = lang === "ar" ? "en" : "ar";
  const canonical = `${site()}/${lang}${path.length ? "/" + path.map((part, i) => encodeURIComponent(i === 0 ? ({ hub: "khalil", events: "okaz", skills: "duali", articles: "muqaffa" } as Record<string, string>)[part] || part : part)).join("/") : ""}`;
  let title = (d as Record<string, string>)[path[0]] || d.name,
    description =
      (d as Record<string, string>)[`${path[0]}Subtitle`] || d.tagline,
    images: string[] = [];
  let languages: Record<string, string> = {
    [lang]: canonical,
    [other]: `${site()}/${other}${path.length ? "/" + path.map((part, i) => encodeURIComponent(i === 0 ? ({ hub: "khalil", events: "okaz", skills: "duali", articles: "muqaffa" } as Record<string, string>)[part] || part : part)).join("/") : ""}`,
  };
  let article = false;
  if (path[0] === "articles" && path[1]) {
    const [a] = await publicRecords("article", {
      language: lang,
      slug: decodeURIComponent(path[1]),
      limit: 1,
    });
    languages = { [lang]: canonical };
    if (a) {
      article = true;
      title = String(a.data.title);
      description = String(a.data.description);
      if (
        a.data.cover &&
        /^(https?:\/\/|\/illustrations\/)/.test(String(a.data.cover))
      )
        images = [String(a.data.cover)];
      const [pair] = await publicRecords("article", {
        language: other,
        translation: String(a.data.translationOf || a.id),
        limit: 1,
      });
      if (pair)
        languages[other] =
          `${site()}/${other}/muqaffa/${encodeURIComponent(String(pair.data.slug))}`;
    }
  }
  if (path[0] === "hub" && path[2]) {
    const [i] = await db
      .select()
      .from(items)
      .where(
        and(
          eq(items.slug, decodeURIComponent(path[2])),
          eq(items.owner, decodeURIComponent(path[1])),
          eq(items.status, "published"),
        ),
      );
    if (i) {
      title = lang === "en" ? i.titleEn || i.title : i.title;
      description =
        lang === "en" ? i.descriptionEn || i.description : i.description;
    }
  }
  if (path[0] === "events" && path[1]) {
    const [e] = await publicRecords("event", { id: path[1], limit: 1 });
    if (e) {
      title = String(e.data.title);
      description = String(e.data.description);
    }
  }
  if (path[0] === "skills" && path[1]) title = `${d.skills}: ${path[1]}`;
  if (["u", "org"].includes(path[0]) && path[1]) title = path[1];
  const privatePage = [
    "admin",
    "settings",
    "submit",
    "login",
    "register",
    "deployments",
  ].includes(path[0]);
  return {
    title:
      lang === "ar"
        ? title === d.name
          ? d.name
          : `${title} | ${d.name}`
        : `${title} | Dhad Hub`,
    description,
    alternates: { canonical, languages },
    robots: privatePage ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ar" ? "ar_SA" : "en_US",
      type: article ? "article" : "website",
      images: images.length ? images : ["/og.svg"],
    },
  };
}
