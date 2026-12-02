import { artworkFor } from "@/lib/artwork";

const TASK_AR: Record<string, string> = {
  "fill-mask": "توقّع الكلمات المحجوبة",
  "text-classification": "تصنيف النصوص",
  "token-classification": "تصنيف الرموز",
  "text-generation": "توليد النصوص",
  "text2text-generation": "تحويل النص",
  translation: "الترجمة",
  "feature-extraction": "استخراج السمات",
  "automatic-speech-recognition": "التعرّف على الكلام",
  "image-text-to-text": "قراءة النص من الصور",
  "image-to-text": "قراءة النص من الصور",
  summarization: "التلخيص",
  "question-answering": "الإجابة عن الأسئلة",
  "sentence-similarity": "تشابه الجمل",
};

const PIPELINE_CATEGORY: Record<string, string> = {
  "fill-mask": "models",
  "text-classification": "proofreading",
  "token-classification": "morphology",
  "text-generation": "models",
  "text2text-generation": "translation",
  translation: "translation",
  "feature-extraction": "models",
  "automatic-speech-recognition": "speech",
  "image-text-to-text": "ocr",
  "image-to-text": "ocr",
  summarization: "education",
  "question-answering": "lexicons",
  "sentence-similarity": "models",
};

const LANG_NAMES: Record<string, [string, string]> = {
  ar: ["العربية", "Arabic"],
  en: ["الإنجليزية", "English"],
  fr: ["الفرنسية", "French"],
  de: ["الألمانية", "German"],
  es: ["الإسبانية", "Spanish"],
  fa: ["الفارسية", "Persian"],
  ur: ["الأردية", "Urdu"],
  tr: ["التركية", "Turkish"],
  multilingual: ["متعددة", "Multilingual"],
};

const HIDDEN_TAG =
  /^(pytorch|safetensors|transformers|tensorflow|tf|jax|onnx|gguf|tensorboard|diffusers|peft|lora|adapter-transformers|text-generation-inference|endpoints_compatible|sentence-transformers|spacy|keras|flair|fastai|mlx)$/i;

const HIDDEN_PREFIX =
  /^(region:|license:|base_model:|dataset:|arxiv:|doi:|deploy:)/i;

const LIBRARIES = [
  "transformers",
  "sentence-transformers",
  "diffusers",
  "peft",
  "spacy",
  "keras",
  "flair",
  "fastai",
  "mlx",
  "gguf",
  "onnx",
];

export function finiteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (
    typeof value === "string" &&
    value.trim() &&
    Number.isFinite(Number(value))
  )
    return Number(value);
  return null;
}

export function formatCount(value: number, lang: string) {
  return value.toLocaleString(lang === "en" ? "en-GB" : "ar-SA-u-nu-latn");
}

export function taskLabel(task: string | null | undefined, lang: string) {
  const key = (task || "").trim();
  if (!key) return "";
  if (lang === "ar" && TASK_AR[key]) return TASK_AR[key];
  if (TASK_AR[key]) return key.replaceAll("-", " ");
  return key;
}

export function glyphFor(category: string, pipeline?: string | null) {
  const mapped = pipeline ? PIPELINE_CATEGORY[pipeline] : undefined;
  return artworkFor(mapped || category || "models");
}

export function languagesFrom(
  tags: string[] = [],
  dialects: string[] = [],
  lang = "ar",
) {
  const out: string[] = [];
  const push = (name: string) => {
    if (name && !out.includes(name)) out.push(name);
  };
  for (const dialect of dialects) push(String(dialect));
  for (const raw of tags) {
    const key = String(raw)
      .trim()
      .toLowerCase()
      .replace(/^language:/, "");
    const pair = LANG_NAMES[key];
    if (pair) push(lang === "ar" ? pair[0] : pair[1]);
  }
  return out;
}

export function libraryFrom(tags: string[] = []) {
  const lower = tags.map((tag) => tag.toLowerCase());
  return LIBRARIES.find((name) => lower.includes(name)) || null;
}

export function visibleTags(
  tags: string[] = [],
  extraHide: string[] = [],
  limit = 3,
) {
  const hide = new Set(
    extraHide.map((tag) => tag.toLowerCase()).filter(Boolean),
  );
  const out: string[] = [];
  for (const raw of tags) {
    const tag = String(raw || "").trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (hide.has(key) || HIDDEN_TAG.test(tag) || HIDDEN_PREFIX.test(tag))
      continue;
    if (out.some((item) => item.toLowerCase() === key)) continue;
    out.push(tag);
    if (out.length >= limit) break;
  }
  return out;
}

const BOILERPLATE =
  /راجع بطاقة النموذج|see the model card for|supported languages, limitations and licen/i;

export function modelBlurb(input: {
  lang: string;
  description?: string | null;
  author?: string | null;
  task?: string | null;
  languages?: string[];
}) {
  const description = (input.description || "").trim();
  if (description && !BOILERPLATE.test(description)) return description;
  const author = (input.author || "").trim();
  const task = taskLabel(input.task, input.lang);
  const languages = (input.languages || []).filter(Boolean).slice(0, 4);
  const list = languages.join(input.lang === "ar" ? "، " : ", ");
  if (input.lang === "ar") {
    const head = task ? `نموذج ${task}` : "نموذج";
    const by = author ? ` من ${author}` : "";
    const langs = list ? ` للغات ${list}` : "";
    return `${head}${by}${langs}.`;
  }
  const head = task ? `${task} model` : "Model";
  const by = author ? ` by ${author}` : "";
  const langs = list ? ` for ${list}` : "";
  return `${head}${by}${langs}.`;
}

export function repoSlug(title: string, owner = "") {
  if (title.includes("/")) return title;
  return owner && title ? `${owner}/${title}` : title;
}

/** Example call built only from the recorded repo id, pipeline, and library. */
export function usageSamples(
  repo: string,
  pipeline: string | null,
  library: string | null,
): Record<string, string> | null {
  if (!repo.includes("/")) return null;
  const lib = (library || "").toLowerCase();
  const task = (pipeline || "").trim();
  const transformers =
    lib === "transformers" ||
    lib === "sentence-transformers" ||
    (!lib && Boolean(task));
  if (!transformers) return null;
  const name = JSON.stringify(repo);
  if (task) {
    const pipe = JSON.stringify(task);
    return {
      Python: `from transformers import pipeline\n\npipe = pipeline(${pipe}, model=${name})`,
      JavaScript: `import { pipeline } from "@huggingface/transformers";\n\nconst pipe = await pipeline(${pipe}, ${name});`,
    };
  }
  return {
    Python: `from transformers import AutoTokenizer, AutoModel\n\nname = ${name}\ntokenizer = AutoTokenizer.from_pretrained(name)\nmodel = AutoModel.from_pretrained(name)`,
  };
}
