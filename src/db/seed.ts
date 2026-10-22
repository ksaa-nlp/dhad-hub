import { saveContent } from "../lib/content";
import { randomBytes, randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { db, sql } from "./index";
import {
  users,
  items,
  articles as articleTable,
  events,
  eventSources,
} from "./schema";
import { normalizeArabic, slugify, hashKey } from "../lib/utils";
import { fetchHF } from "../lib/network";
import { articles, translations } from "./articles";
import { sources } from "../worker/sources.seed";
export const hfIds = [
  "aubmindlab/bert-base-arabertv02",
  "CAMeL-Lab/bert-base-arabic-camelbert-mix",
  "CAMeL-Lab/bert-base-arabic-camelbert-da-sentiment",
  "CAMeL-Lab/bert-base-arabic-camelbert-msa-ner",
  "inception42/jais-13b-chat",
  "inception42/Jais-2-8B-Chat",
  "aubmindlab/aragpt2-base",
  "aubmindlab/aragpt2-mega",
  "UBC-NLP/MARBERT",
  "UBC-NLP/AraT5v2-base-1024",
  "humain-ai/ALLaM-7B-Instruct-preview",
  "silma-ai/SILMA-9B-Instruct-v1.0",
  "Helsinki-NLP/opus-mt-ar-en",
  "Helsinki-NLP/opus-mt-en-ar",
];
const tools = [
  [
    "CAMeL Tools",
    "https://github.com/CAMeL-Lab/camel_tools",
    "morphology",
    "مجموعة أدوات مفتوحة لمعالجة اللغة العربية من CAMeL Lab.",
    "MIT",
  ],
  [
    "Farasa",
    "https://farasa.qcri.org/",
    "morphology",
    "واجهة لأدوات معالجة اللغة العربية من معهد قطر لبحوث الحوسبة.",
    "راجع شروط الموقع",
  ],
  [
    "Mishkal",
    "https://github.com/linuxscout/mishkal",
    "diacritization",
    "مشروع مفتوح المصدر للتشكيل الآلي للنص العربي.",
    "GPL-3.0",
  ],
  [
    "Qutrub",
    "https://github.com/linuxscout/qutrub",
    "morphology",
    "مشروع لتصريف الأفعال العربية.",
    "GPL-3.0",
  ],
  [
    "Masader / مصادر",
    "https://arbml.github.io/masader/",
    "data",
    "دليل لمجموعات بيانات معالجة اللغة العربية.",
    "راجع ترخيص كل مجموعة",
  ],
  [
    "سِوار / Siwar",
    "https://siwar.ksaa.gov.sa/",
    "lexicons",
    "منصة المعاجم العربية التابعة لمجمع الملك سلمان العالمي للغة العربية.",
    "راجع شروط الموقع",
  ],
  [
    "فلك / Falak",
    "https://falak.ksaa.gov.sa/",
    "lexicons",
    "منصة للمدونات اللغوية من مجمع الملك سلمان العالمي للغة العربية.",
    "راجع شروط الموقع",
  ],
  [
    "BALSAM / بلسم",
    "https://benchmarks.ksaa.gov.sa/b/balsam",
    "models",
    "صفحة معيار بلسم لتقييم النماذج اللغوية العربية.",
    "راجع شروط الموقع",
  ],
  [
    "Open Arabic LLM Leaderboard",
    "https://huggingface.co/spaces/OALL/Open-Arabic-LLM-Leaderboard",
    "models",
    "لوحة عامة لمقارنة نتائج تقييم نماذج لغوية عربية.",
    "راجع بطاقة المشروع",
  ],
  [
    "PyArabic",
    "https://github.com/linuxscout/pyarabic",
    "morphology",
    "مكتبة Python للتعامل مع الحروف والنصوص العربية.",
    "GPL-3.0",
  ],
  [
    "Tashaphyne",
    "https://github.com/linuxscout/tashaphyne",
    "morphology",
    "مكتبة للتجذيع الخفيف وتحليل الكلمات العربية.",
    "GPL-3.0",
  ],
  [
    "Amiri",
    "https://github.com/aliftype/amiri",
    "fonts",
    "خط عربي مفتوح المصدر بأسلوب النسخ.",
    "OFL-1.1",
  ],
  [
    "Noto Naskh Arabic",
    "https://github.com/notofonts/arabic",
    "fonts",
    "مستودع خطوط Noto العربية، ومنها خط النسخ.",
    "OFL-1.1",
  ],
  [
    "Quran Foundation API",
    "https://api-docs.quran.foundation/",
    "quran",
    "توثيق واجهات Quran Foundation البرمجية؛ راجع شروط الوصول والاستخدام.",
    "راجع شروط API",
  ],
];
async function seed() {
  const email = (
    process.env.SEED_ADMIN_EMAIL ||
    process.env.ADMIN_EMAILS?.split(",")[0] ||
    "admin@example.invalid"
  ).toLowerCase();
  const exists = await sql`select id from users where email=${email}`;
  if (!exists.length) {
    const password =
      process.env.SEED_ADMIN_PASSWORD || randomBytes(20).toString("base64url");
    const nameTaken =
      await sql`select id from users where username='dhad-team'`;
    const inserted = await db
      .insert(users)
      .values({
        id: randomUUID(),
        email,
        username: nameTaken.length
          ? "dhad-admin-" + hashKey(email).slice(0, 8)
          : "dhad-team",
        password: await hash(password, 12),
        role: "admin",
      })
      .onConflictDoNothing()
      .returning({ id: users.id });
    if (inserted.length && !process.env.SEED_ADMIN_PASSWORD)
      console.log("Generated seed admin password (copy once):", password);
  }
  for (const [title, url, category, description, license] of tools) {
    await db
      .insert(items)
      .values({
        id: "tool:" + title,
        owner: "dhad-team",
        slug: slugify(title),
        title,
        url,
        category,
        description,
        license,
        readme: `# ${title}\n\n${description}\n\n[الموقع الأصلي / Original source](${url})\n\nراجع التوثيق والترخيص في المصدر قبل الاستخدام. إدراج الأداة لا يعني وجود شراكة مع أصحابها.`,
        status: "published",
        search: normalizeArabic(title + " " + description + " " + category),
        badges: category === "quran" ? [] : ["عربي أولًا"],
      })
      .onConflictDoNothing();
  }
  for (let n = 0; n < hfIds.length; n += 3) {
    await Promise.all(
      hfIds.slice(n, n + 3).map(async (id) => {
        const hf = await fetchHF(id);
        await db
          .insert(items)
          .values({
            id: "hf:" + id,
            owner: id.split("/")[0],
            slug: slugify(id.split("/")[1]),
            title: hf.title,
            description: hf.metadata.fetched
              ? "نموذج من Hugging Face. راجع بطاقة النموذج للتفاصيل والقيود."
              : "لم تُجلب البيانات بعد / Metadata not fetched yet",
            url: `https://huggingface.co/${id}`,
            category: "models",
            kind: "model",
            license:
              "license" in hf.metadata
                ? String(hf.metadata.license)
                : "unspecified",
            metadata: hf.metadata,
            tags: Array.isArray(hf.metadata.tags)
              ? hf.metadata.tags
                  .filter((t: unknown) => typeof t === "string")
                  .slice(0, 20)
              : [],
            readme: hf.readme,
            status: "published",
            search: normalizeArabic(id + " " + JSON.stringify(hf.metadata)),
          })
          .onConflictDoUpdate({
            target: items.id,
            set: hf.metadata.fetched
              ? {
                  metadata: hf.metadata,
                  readme: hf.readme,
                  description:
                    "نموذج من Hugging Face. راجع بطاقة النموذج للتفاصيل والقيود.",
                  license:
                    "license" in hf.metadata
                      ? String(hf.metadata.license)
                      : "unspecified",
                  search: normalizeArabic(
                    id + " " + JSON.stringify(hf.metadata),
                  ),
                  updatedAt: new Date(),
                }
              : { id: "hf:" + id },
          });
      }),
    );
  }
  for (const [n, a] of articles.entries()) {
    if (
      !(
        await db
          .select({ id: articleTable.id })
          .from(articleTable)
          .where(
            (await import("drizzle-orm")).eq(articleTable.id, "article:" + n),
          )
      ).length
    )
      await saveContent(
        "article",
        "article:" + n,
        { ...a, language: "ar", author: "فريق خدمات لغة الضاد" },
        "published",
      );
  }
  for (const a of translations) {
    if (
      !(
        await db
          .select({ id: articleTable.id })
          .from(articleTable)
          .where(
            (await import("drizzle-orm")).eq(
              articleTable.id,
              "translation:" + a.index,
            ),
          )
      ).length
    )
      await saveContent(
        "article",
        "translation:" + a.index,
        {
          ...a,
          language: "en",
          category: "Guides",
          author: "فريق خدمات لغة الضاد",
          translationOf: "article:" + a.index,
        },
        "published",
      );
  }
  for (const s of sources)
    await db
      .insert(eventSources)
      .values({
        id: s.id,
        name: s.id,
        kind: s.format as "ical" | "jsonld",
        url: s.url,
        enabled: s.enabled,
        trusted: s.trusted,
        note: s.note,
      })
      .onConflictDoNothing();
  await db
    .insert(events)
    .values({
      id: "example-event",
      dedupeHash: "example-event",
      title: "مثال توضيحي: ورشة أدوات اللغة العربية / Example workshop",
      description:
        "هذا مثال لعرض واجهة الفعاليات، وليس إعلانًا عن لقاء حقيقي. This is a UI example, not a real event or registration invitation.",
      startsAt: new Date("2026-11-12T15:00:00Z"),
      endsAt: new Date("2026-11-12T16:00:00Z"),
      url: "https://example.com",
      online: true,
      type: "workshop",
      isExample: true,
      status: "published",
    })
    .onConflictDoNothing();
  console.log(
    "Seed completed: real directory entries, HF metadata, original articles; no unlabelled invented events.",
  );
  await sql.end();
}
seed().catch(() => {
  console.error("Seed failed");
  process.exit(1);
});
