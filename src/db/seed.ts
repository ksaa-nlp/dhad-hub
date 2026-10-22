import { academySeed } from "./academies.seed";
import { academies } from "./schema";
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
    "مجموعة أدوات مفتوحة لمعالجة اللغة العربية من مختبر كامل في جامعة نيويورك أبوظبي.",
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
    "مكتبة بايثون للتعامل مع الحروف والنصوص العربية.",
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
    "مستودع خطوط نوتو العربية، ومنها خط النسخ.",
    "OFL-1.1",
  ],
  [
    "Quran Foundation API",
    "https://api-docs.quran.foundation/",
    "quran",
    "توثيق الواجهات البرمجية لمؤسسة القرآن؛ راجع شروط الوصول والاستخدام.",
    "راجع شروط الواجهة البرمجية",
  ],
];
// Arabic display names for /ar (ids and slugs still derive from the original title).
const toolArabicTitles: Record<string, string> = {
  "CAMeL Tools": "أدوات كامل",
  Farasa: "فَراسة",
  Mishkal: "مِشكال",
  Qutrub: "قُطرب",
  "Open Arabic LLM Leaderboard": "لوحة صدارة النماذج اللغوية العربية المفتوحة",
  PyArabic: "باي عربي",
  Tashaphyne: "تشافين",
  Amiri: "خط أميري",
  "Noto Naskh Arabic": "خط نوتو نسخ العربي",
  "Quran Foundation API": "الواجهة البرمجية لمؤسسة القرآن",
};
const toolEnglish = [
  [
    "CAMeL Tools",
    "An open source Python toolkit from CAMeL Lab for Arabic morphology, dialect identification, named entity recognition and sentiment analysis.",
  ],
  [
    "Farasa",
    "Arabic NLP tools from Qatar Computing Research Institute, including segmentation, part of speech tagging and parsing.",
  ],
  [
    "Mishkal",
    "An open source tool that automatically adds diacritics to Arabic text.",
  ],
  ["Qutrub", "An open source Arabic verb conjugator."],
  ["Masader", "A catalogue of Arabic natural language processing datasets."],
  [
    "Siwar",
    "The Arabic dictionary platform of the King Salman Global Academy for Arabic Language.",
  ],
  [
    "Falak",
    "A linguistic corpus platform from the King Salman Global Academy for Arabic Language.",
  ],
  ["BALSAM", "The BALSAM benchmark for evaluating Arabic language models."],
  [
    "Open Arabic LLM Leaderboard",
    "A public leaderboard comparing evaluation results for Arabic large language models.",
  ],
  ["PyArabic", "A Python library for working with Arabic letters and text."],
  [
    "Tashaphyne",
    "A Python library for light stemming and analysis of Arabic words.",
  ],
  ["Amiri", "An open source Arabic typeface in the Naskh style."],
  [
    "Noto Naskh Arabic",
    "The Noto Arabic font repository, including the Naskh typeface.",
  ],
  [
    "Quran Foundation API",
    "Documentation for Quran Foundation APIs. Consult the source for access and usage terms.",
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
  await db
    .insert(users)
    .values({
      id: "demo-user",
      email: "demo@example.invalid",
      username: "demo",
      name: "Demo",
      password: await hash(randomBytes(24).toString("base64url"), 12),
    })
    .onConflictDoNothing();
  for (const [
    index,
    [originalTitle, url, category, description, license],
  ] of tools.entries()) {
    const [titleEn, descriptionEn] = toolEnglish[index];
    const title = toolArabicTitles[originalTitle] ?? (originalTitle.includes(" / ")
      ? originalTitle.split(" / ").find((t) => /[\u0600-\u06ff]/.test(t))!
      : originalTitle);
    const readme = `# ${title}\n\n${description}\n\n[المصدر](${url})\n\nراجع التوثيق والترخيص في المصدر قبل الاستخدام. إدراج الأداة لا يعني وجود شراكة مع أصحابها.`;
    const readmeEn = `# ${titleEn}\n\n${descriptionEn}\n\n[Original source](${url})\n\nConsult the upstream documentation and license before use. Listing does not imply a partnership.`;
    await db
      .insert(items)
      .values({
        id: "tool:" + originalTitle,
        owner: "dhad-team",
        slug: slugify(originalTitle),
        title,
        url,
        category,
        description,
        license,
        titleEn,
        descriptionEn,
        readme,
        readmeEn,
        status: "published",
        search: normalizeArabic(title + " " + titleEn + " " + description + " " + category),
        badges: category === "quran" ? [] : ["عربي أولًا"],
      })
      .onConflictDoUpdate({
        target: items.id,
        set: {
          title,
          titleEn,
          description,
          descriptionEn,
          readme,
          readmeEn,
          license,
          search: normalizeArabic(
            title +
              " " +
              titleEn +
              " " +
              description +
              " " +
              descriptionEn +
              " " +
              category,
          ),
        },
      });
  }
  for (let n = 0; n < hfIds.length; n += 3) {
    await Promise.all(
      hfIds.slice(n, n + 3).map(async (id) => {
        const hf = await fetchHF(id);
        const task =
          "pipeline_tag" in hf.metadata
            ? String(hf.metadata.pipeline_tag || "")
            : "";
        const author =
          "author" in hf.metadata
            ? String(hf.metadata.author)
            : id.split("/")[0];
        const taskAr: Record<string, string> = {
          "fill-mask": "توقّع الكلمات المحجوبة",
          "text-classification": "تصنيف النصوص",
          "token-classification": "تصنيف الرموز واستخراج الكيانات",
          "text-generation": "توليد النصوص",
          "text2text-generation": "توليد النص من نص",
          translation: "الترجمة",
          "feature-extraction": "استخراج السمات",
        };
        const description = hf.metadata.fetched
          ? `نموذج من ${author}${task ? ` لمهمة ${taskAr[task] || task}` : ""}. راجع بطاقة النموذج للغات المدعومة والقيود والترخيص.`
          : "لم تُجلب البيانات بعد.";
        const descriptionEn = hf.metadata.fetched
          ? `A model by ${author}${task ? ` for ${task.replaceAll("-", " ")}` : ""}. See the model card for supported languages, limitations and license.`
          : "Metadata not fetched yet.";
        await db
          .insert(items)
          .values({
            id: "hf:" + id,
            owner: id.split("/")[0],
            slug: slugify(id.split("/")[1]),
            title: hf.title,
            titleEn: hf.title,
            description,
            descriptionEn,
            readmeEn: hf.readme,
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
                  titleEn: hf.title,
                  description,
                  descriptionEn,
                  readmeEn: hf.readme,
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
      // Articles 0 and 3 were revised to drop Latin text from the Arabic copy.
      [0, 2, 3].includes(n) ||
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
  for (const academy of academySeed)
    await db
      .insert(academies)
      .values(academy)
      .onConflictDoUpdate({ target: academies.slug, set: academy });
  await sql`update items set featured=true where id in ('tool:CAMeL Tools','tool:Mishkal','tool:Qutrub')`;
  const covers = ["nlp", "diacritics", "models", "rtl", "dialects"];
  for (const [index, topic] of covers.entries()) {
    await sql`update articles set cover_url=${"/illustrations/cover-" + topic + ".webp"} where id in ${sql(["article:" + index, "translation:" + index])}`;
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
      .onConflictDoUpdate({
        target: eventSources.id,
        set: {
          enabled: s.enabled,
          trusted: s.trusted,
          note: s.note,
          ...(s.trusted ? { etag: null, lastModified: null } : {}),
        },
      });
  await db
    .insert(events)
    .values({
      id: "example-event",
      dedupeHash: "example-event",
      title: "ورشة أدوات اللغة العربية",
      titleEn: "Arabic language tools workshop",
      description: "هذا مثال لعرض واجهة الفعاليات، وليس إعلانًا عن لقاء حقيقي.",
      descriptionEn:
        "This is a UI example, not a real event or registration invitation.",
      startsAt: new Date("2026-11-12T15:00:00Z"),
      endsAt: new Date("2026-11-12T16:00:00Z"),
      url: "https://example.com",
      online: true,
      type: "workshop",
      isExample: true,
      status: "published",
    })
    .onConflictDoUpdate({
      target: events.id,
      set: {
        title: "ورشة أدوات اللغة العربية",
        titleEn: "Arabic language tools workshop",
        description:
          "هذا مثال لعرض واجهة الفعاليات، وليس إعلانًا عن لقاء حقيقي.",
        descriptionEn:
          "This is a UI example, not a real event or registration invitation.",
      },
    });
  console.log(
    "Seed completed: real directory entries, HF metadata, original articles; no unlabelled invented events.",
  );
  await sql.end();
}
seed().catch(() => {
  console.error("Seed failed");
  process.exit(1);
});
