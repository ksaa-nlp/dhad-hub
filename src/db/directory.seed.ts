/**
 * Curated directory of real, publicly available Arabic language resources,
 * grouped by the home-page categories (src/i18n categories). Every URL was
 * checked live on 2026-11-24; licences of GitHub/Hugging Face entries come
 * from the upstream repository metadata. Makers are listed only when the
 * official page states them.
 *
 * Seeded idempotently by src/db/seed.ts as `tool:<name>` rows owned by the
 * curator account; user submissions are never touched.
 */
export type DirectoryEntry = {
  /** Stable key: the row id is `tool:${name}`. Never rename. */
  name: string;
  title: string;
  titleEn: string;
  url: string;
  category: string;
  kind: "service" | "dataset";
  license: string;
  /** Upstream maker in Arabic; omitted when not confirmed. */
  maker?: string;
  description: string;
  descriptionEn: string;
  tags: string[];
  /** false for general/multilingual resources: no «عربي أولًا» badge. */
  arabicFirst?: false;
};

const OPEN = "مفتوح المصدر";
const FREE = "مجاني";
const PAID = "مدفوع";
const API = "API";
const TERMS = "راجع شروط الموقع";

export const directorySeed: DirectoryEntry[] = [
  // ── التدقيق اللغوي والإملائي ──
  {
    name: "Sahehly",
    title: "صحّحلي",
    titleEn: "Sahehly",
    url: "https://sahehly.com/",
    category: "proofreading",
    kind: "service",
    license: TERMS,
    description:
      "موقع عربي للتدقيق الإملائي والنحوي وتشكيل النصوص مباشرة من المتصفح.",
    descriptionEn:
      "An Arabic web service for spelling and grammar checking and adding diacritics to text.",
    tags: [FREE],
  },
  {
    name: "Qalam",
    title: "قلم",
    titleEn: "Qalam",
    url: "https://qalam.ai/",
    category: "proofreading",
    kind: "service",
    license: TERMS,
    description: "مدقق لغوي عربي ومساعد كتابة يعتمد على الذكاء الاصطناعي.",
    descriptionEn: "An AI-powered Arabic proofreader and writing assistant.",
    tags: [],
  },
  {
    name: "LanguageTool",
    arabicFirst: false,
    title: "LanguageTool",
    titleEn: "LanguageTool",
    url: "https://languagetool.org/",
    category: "proofreading",
    kind: "service",
    license: "LGPL-2.1",
    maker: "شركة لانغويج تولر ومجتمع المساهمين",
    description:
      "مدقق نحوي وإملائي متعدد اللغات يدعم العربية، نواته مفتوحة المصدر وله إضافات للمتصفح ومحررات النصوص.",
    descriptionEn:
      "A multilingual grammar and spell checker with Arabic support; open source core with browser and editor add-ons.",
    tags: [OPEN, FREE, PAID, API],
  },
  {
    name: "Ghalatawi",
    title: "غلطاوي",
    titleEn: "Ghalatawi",
    url: "https://github.com/linuxscout/ghalatawi",
    category: "proofreading",
    kind: "service",
    license: "GPL-3.0",
    maker: "طه زروقي",
    description:
      "مكتبة Python للتصحيح التلقائي للأخطاء الإملائية الشائعة في النص العربي.",
    descriptionEn:
      "A Python library that auto-corrects common Arabic spelling mistakes.",
    tags: [OPEN],
  },
  {
    name: "Hunspell",
    arabicFirst: false,
    title: "Hunspell",
    titleEn: "Hunspell",
    url: "https://github.com/hunspell/hunspell",
    category: "proofreading",
    kind: "service",
    license: "LGPL-2.1",
    description:
      "محرّك التدقيق الإملائي المستخدم في LibreOffice وFirefox وغيرها، ويعمل مع قواميس العربية.",
    descriptionEn:
      "The spell-checking engine used by LibreOffice, Firefox and others; works with Arabic dictionaries.",
    tags: [OPEN],
  },
  {
    name: "CAMeL Arabic GEC",
    title: "تصحيح الأخطاء النحوية من مختبر كامل",
    titleEn: "CAMeL Lab Arabic GEC",
    url: "https://github.com/CAMeL-Lab/arabic-gec",
    category: "proofreading",
    kind: "service",
    license: "MIT",
    maker: "مختبر كامل، جامعة نيويورك أبوظبي",
    description:
      "شيفرة ونماذج وبيانات بحثية لتصحيح الأخطاء النحوية والإملائية في العربية آليًا.",
    descriptionEn:
      "Research code, models and data for Arabic grammatical error correction.",
    tags: [OPEN],
  },
  // ── التشكيل الآلي ──
  {
    name: "Shakkala",
    title: "شكّالة",
    titleEn: "Shakkala",
    url: "https://github.com/Barqawiz/Shakkala",
    category: "diacritization",
    kind: "service",
    license: "راجع ترخيص المستودع",
    maker: "أحمد البرقاوي",
    description: "نظام تشكيل آلي للنص العربي مبني على التعلم العميق.",
    descriptionEn: "A deep learning system for Arabic text diacritization.",
    tags: [OPEN],
  },
  {
    name: "CATT",
    title: "CATT للتشكيل",
    titleEn: "CATT",
    url: "https://github.com/abjadai/catt",
    category: "diacritization",
    kind: "service",
    license: "Apache-2.0",
    maker: "أبجد للذكاء الاصطناعي",
    description:
      "نموذج محوّل على مستوى الحروف لتشكيل النص العربي، مع شيفرة التدريب والاستخدام.",
    descriptionEn:
      "A character-based transformer for Arabic diacritization, with training and inference code.",
    tags: [OPEN],
  },
  {
    name: "Shakkelha",
    title: "شكّلها",
    titleEn: "Shakkelha",
    url: "https://github.com/AliOsm/shakkelha",
    category: "diacritization",
    kind: "service",
    license: "MIT",
    maker: "علي فاضل وزملاؤه",
    description: "نماذج شبكات عصبية لتشكيل النص العربي آليًا.",
    descriptionEn: "Neural network models for automatic Arabic diacritization.",
    tags: [OPEN],
  },
  {
    name: "libtashkeel",
    title: "libtashkeel",
    titleEn: "libtashkeel",
    url: "https://github.com/mush42/libtashkeel",
    category: "diacritization",
    kind: "service",
    license: "MIT",
    description:
      "مكتبة خفيفة لإضافة الحركات إلى النص العربي، تعمل دون اتصال وتصلح للتطبيقات وقارئات الشاشة.",
    descriptionEn:
      "A lightweight offline library that adds diacritics to Arabic text, suitable for apps and screen readers.",
    tags: [OPEN],
  },
  {
    name: "Arabic Text Diacritization Benchmark",
    title: "معيار تشكيل النص العربي",
    titleEn: "Arabic Text Diacritization Benchmark",
    url: "https://github.com/AliOsm/arabic-text-diacritization",
    category: "diacritization",
    kind: "dataset",
    license: "MIT",
    maker: "علي فاضل وزملاؤه",
    description:
      "مجموعة بيانات ومعيار لمقارنة أنظمة التشكيل الآلي، مستخلصة من مدونة تشكيلة.",
    descriptionEn:
      "A dataset and benchmark for comparing Arabic diacritization systems, derived from the Tashkeela corpus.",
    tags: [OPEN],
  },
  {
    name: "Tashkeela",
    title: "مدونة تشكيلة",
    titleEn: "Tashkeela corpus",
    url: "https://huggingface.co/datasets/arbml/tashkeela",
    category: "diacritization",
    kind: "dataset",
    license: "راجع بطاقة البيانات",
    maker: "طه زروقي",
    description:
      "مدونة كبيرة من النصوص العربية المشكولة، تُستخدم لتدريب أنظمة التشكيل وتقييمها.",
    descriptionEn:
      "A large corpus of fully diacritized Arabic text used to train and evaluate diacritizers.",
    tags: [FREE],
  },
  // ── الصرف والإعراب ──
  {
    name: "MADAMIRA",
    title: "مدميرا",
    titleEn: "MADAMIRA",
    url: "https://camel.abudhabi.nyu.edu/madamira/",
    category: "morphology",
    kind: "service",
    license: TERMS,
    maker: "مختبر كامل، جامعة نيويورك أبوظبي",
    description:
      "محلل صرفي ومُجزّئ للعربية الفصحى واللهجة المصرية، يحدد الوسوم الصرفية والتشكيل.",
    descriptionEn:
      "A morphological analyzer and disambiguator for MSA and Egyptian Arabic, with tagging and diacritization.",
    tags: [],
  },
  {
    name: "Qalsadi",
    title: "القلصادي",
    titleEn: "Qalsadi",
    url: "https://github.com/linuxscout/qalsadi",
    category: "morphology",
    kind: "service",
    license: "راجع ترخيص المستودع",
    maker: "طه زروقي",
    description: "مكتبة Python للتحليل الصرفي للكلمات العربية.",
    descriptionEn: "A Python library for Arabic morphological analysis.",
    tags: [OPEN],
  },
  {
    name: "Stanza",
    arabicFirst: false,
    title: "Stanza",
    titleEn: "Stanza",
    url: "https://stanfordnlp.github.io/stanza/",
    category: "morphology",
    kind: "service",
    license: "Apache-2.0",
    maker: "مجموعة معالجة اللغات الطبيعية، جامعة ستانفورد",
    description:
      "مكتبة Python لتحليل النصوص تدعم العربية: تقطيع، ووسم أقسام الكلام، وتحليل الاعتماديات النحوية.",
    descriptionEn:
      "A Python NLP library with Arabic support: tokenization, part-of-speech tagging and dependency parsing.",
    tags: [OPEN],
  },
  {
    name: "CamelParser",
    title: "CamelParser للإعراب",
    titleEn: "CamelParser",
    url: "https://github.com/CAMeL-Lab/camel_parser",
    category: "morphology",
    kind: "service",
    license: "MIT",
    maker: "مختبر كامل، جامعة نيويورك أبوظبي",
    description:
      "محلل نحوي للعربية يستخرج علاقات الاعتماد بين الكلمات (شجرة الإعراب).",
    descriptionEn: "An Arabic dependency parser that produces syntactic trees.",
    tags: [OPEN],
  },
  {
    name: "SinaTools",
    title: "أدوات سينا",
    titleEn: "SinaTools",
    url: "https://github.com/SinaLab/sinatools",
    category: "morphology",
    kind: "service",
    license: "MIT",
    maker: "مختبر سينا، جامعة بيرزيت",
    description:
      "حزمة مفتوحة لمعالجة العربية: تحليل صرفي، واستخراج الكيانات، وتوضيح دلالة الكلمات.",
    descriptionEn:
      "An open Arabic NLP toolkit: morphology, named entity recognition and word sense disambiguation.",
    tags: [OPEN],
  },
  // ── OCR عربي ──
  {
    name: "Tesseract OCR",
    arabicFirst: false,
    title: "Tesseract",
    titleEn: "Tesseract OCR",
    url: "https://github.com/tesseract-ocr/tesseract",
    category: "ocr",
    kind: "service",
    license: "Apache-2.0",
    description:
      "محرك OCR مفتوح المصدر يدعم التعرف على النص العربي في الصور والمستندات الممسوحة.",
    descriptionEn:
      "An open source OCR engine that recognizes Arabic text in images and scanned documents.",
    tags: [OPEN],
  },
  {
    name: "Tesseract tessdata_best",
    arabicFirst: false,
    title: "نماذج Tesseract الدقيقة (tessdata_best)",
    titleEn: "Tesseract tessdata_best",
    url: "https://github.com/tesseract-ocr/tessdata_best",
    category: "ocr",
    kind: "dataset",
    license: "Apache-2.0",
    description:
      "أدق نماذج Tesseract المدرّبة، ومنها نموذج العربية (ara) ونموذج الخط العربي.",
    descriptionEn:
      "The most accurate trained Tesseract models, including Arabic (ara) and the Arabic script model.",
    tags: [OPEN],
  },
  {
    name: "Kraken",
    arabicFirst: false,
    title: "Kraken",
    titleEn: "Kraken",
    url: "https://kraken.re/",
    category: "ocr",
    kind: "service",
    license: "Apache-2.0",
    description:
      "نظام OCR مفتوح للمخطوطات والنصوص التاريخية، يدعم الكتابة من اليمين لليسار والخط العربي.",
    descriptionEn:
      "An open OCR system for historical documents and manuscripts with right-to-left and Arabic script support.",
    tags: [OPEN],
  },
  {
    name: "eScriptorium",
    arabicFirst: false,
    title: "eScriptorium",
    titleEn: "eScriptorium",
    url: "https://gitlab.com/scripta/escriptorium",
    category: "ocr",
    kind: "service",
    license: "راجع ترخيص المستودع",
    description:
      "منصة ويب لتفريغ المخطوطات والوثائق التاريخية آليًا، مبنية على Kraken وتُستخدم للمخطوطات العربية.",
    descriptionEn:
      "A web platform for automatic transcription of manuscripts and historical documents, built on Kraken.",
    tags: [OPEN],
  },
  {
    name: "EasyOCR",
    arabicFirst: false,
    title: "EasyOCR",
    titleEn: "EasyOCR",
    url: "https://github.com/JaidedAI/EasyOCR",
    category: "ocr",
    kind: "service",
    license: "Apache-2.0",
    maker: "جيديد إيه آي",
    description: "مكتبة OCR جاهزة للاستخدام تدعم أكثر من 80 لغة منها العربية.",
    descriptionEn:
      "A ready-to-use OCR library supporting 80+ languages, including Arabic.",
    tags: [OPEN],
  },
  {
    name: "PaddleOCR",
    arabicFirst: false,
    title: "PaddleOCR",
    titleEn: "PaddleOCR",
    url: "https://github.com/PaddlePaddle/PaddleOCR",
    category: "ocr",
    kind: "service",
    license: "Apache-2.0",
    maker: "بايدو (منصة بادل بادل)",
    description:
      "حزمة OCR وتحليل مستندات متعددة اللغات، ولها نماذج للتعرف على النص العربي.",
    descriptionEn:
      "A multilingual OCR and document parsing toolkit with Arabic recognition models.",
    tags: [OPEN],
  },
  {
    name: "Surya",
    arabicFirst: false,
    title: "Surya",
    titleEn: "Surya",
    url: "https://github.com/datalab-to/surya",
    category: "ocr",
    kind: "service",
    license: "Apache-2.0",
    maker: "داتالاب",
    description:
      "أداة OCR وتحليل تخطيط الصفحات وترتيب القراءة والجداول، تدعم لغات كثيرة منها العربية.",
    descriptionEn:
      "OCR, layout analysis, reading order and table recognition for many languages, including Arabic.",
    tags: [OPEN],
  },
  {
    name: "Google Cloud Vision OCR",
    arabicFirst: false,
    title: "Google Cloud Vision OCR",
    titleEn: "Google Cloud Vision OCR",
    url: "https://cloud.google.com/vision/docs/languages",
    category: "ocr",
    kind: "service",
    license: PAID,
    maker: "جوجل",
    description:
      "خدمة سحابية مدفوعة لاستخراج النص من الصور والمستندات، والعربية ضمن اللغات المدعومة.",
    descriptionEn:
      "A paid cloud API that extracts text from images and documents; Arabic is supported.",
    tags: [PAID, API],
  },
  // ── الكلام واللهجات ──
  {
    name: "Whisper",
    arabicFirst: false,
    title: "Whisper",
    titleEn: "Whisper",
    url: "https://github.com/openai/whisper",
    category: "speech",
    kind: "service",
    license: "MIT",
    maker: "أوبن إيه آي",
    description:
      "نظام مفتوح للتعرف على الكلام وتحويله إلى نص، يدعم العربية ولغات كثيرة.",
    descriptionEn:
      "An open speech recognition system that transcribes Arabic and many other languages.",
    tags: [OPEN],
  },
  {
    name: "Common Voice Arabic",
    title: "Common Voice بالعربية",
    titleEn: "Common Voice Arabic",
    url: "https://commonvoice.mozilla.org/ar",
    category: "speech",
    kind: "dataset",
    license: "CC0-1.0",
    maker: "موزيلا",
    description:
      "مجموعة بيانات صوتية مفتوحة يساهم فيها المتطوعون بتسجيل جمل عربية ومراجعتها.",
    descriptionEn:
      "An open voice dataset where volunteers record and validate Arabic sentences.",
    tags: [OPEN, FREE],
  },
  {
    name: "ArabicSpeech",
    title: "مجتمع ArabicSpeech",
    titleEn: "ArabicSpeech",
    url: "https://arabicspeech.org/",
    category: "speech",
    kind: "service",
    license: TERMS,
    description:
      "مجتمع بحثي لتقنيات الكلام العربي يجمع مجموعات البيانات والمسابقات والمعايير مثل MGB.",
    descriptionEn:
      "A research community for Arabic speech technology, gathering datasets, challenges and benchmarks such as MGB.",
    tags: [FREE],
  },
  {
    name: "Klaam",
    title: "كلام",
    titleEn: "Klaam",
    url: "https://github.com/ARBML/klaam",
    category: "speech",
    kind: "service",
    license: "MIT",
    maker: "مجتمع أربمل",
    description:
      "حزمة مفتوحة للتعرف على الكلام العربي وتصنيفه وتحويل النص إلى كلام.",
    descriptionEn:
      "An open toolkit for Arabic speech recognition, classification and text-to-speech.",
    tags: [OPEN],
  },
  {
    name: "NADI",
    title: "مسابقة NADI للهجات",
    titleEn: "NADI shared tasks",
    url: "https://nadi.dlnlp.ai/",
    category: "speech",
    kind: "dataset",
    license: TERMS,
    description:
      "سلسلة مسابقات بحثية لتحديد اللهجات العربية آليًا، مع بيانات تغطي دولًا عربية كثيرة.",
    descriptionEn:
      "A series of shared tasks on Arabic dialect identification, with data covering many Arab countries.",
    tags: [FREE],
  },
  {
    name: "MADAR Corpus",
    title: "مدونة مدار للهجات",
    titleEn: "MADAR parallel corpus",
    url: "https://camel.abudhabi.nyu.edu/madar-parallel-corpus/",
    category: "speech",
    kind: "dataset",
    license: TERMS,
    maker: "مختبر كامل، جامعة نيويورك أبوظبي",
    description:
      "مدونة موازية لجمل بلهجات 25 مدينة عربية مع الفصحى والإنجليزية والفرنسية.",
    descriptionEn:
      "A parallel corpus of sentences in the dialects of 25 Arab cities alongside MSA, English and French.",
    tags: [FREE],
  },
  {
    name: "QCRI Dialectal POS",
    title: "وسوم أقسام الكلام للهجات (QCRI)",
    titleEn: "QCRI Arabic dialect POS",
    url: "https://huggingface.co/datasets/QCRI/arabic_pos_dialect",
    category: "speech",
    kind: "dataset",
    license: "Apache-2.0",
    maker: "معهد قطر لبحوث الحوسبة",
    description:
      "تغريدات بلهجات عربية (مصرية وخليجية وشامية ومغاربية) موسومة بأقسام الكلام.",
    descriptionEn:
      "Dialectal Arabic tweets (Egyptian, Gulf, Levantine, Maghrebi) annotated with part-of-speech tags.",
    tags: [OPEN],
  },
  // ── الترجمة ──
  {
    name: "Google Translate",
    arabicFirst: false,
    title: "ترجمة Google",
    titleEn: "Google Translate",
    url: "https://translate.google.com/",
    category: "translation",
    kind: "service",
    license: FREE,
    maker: "جوجل",
    description:
      "خدمة ترجمة آلية مجانية من العربية وإليها، ولها واجهة API مدفوعة للمطورين.",
    descriptionEn:
      "A free machine translation service to and from Arabic, with a paid API for developers.",
    tags: [FREE, API],
  },
  {
    name: "DeepL",
    arabicFirst: false,
    title: "DeepL",
    titleEn: "DeepL Translator",
    url: "https://www.deepl.com/translator",
    category: "translation",
    kind: "service",
    license: "مجاني مع خطط مدفوعة",
    maker: "شركة ديب إل",
    description:
      "مترجم آلي يدعم العربية، له نسخة مجانية وخطط مدفوعة وواجهة API.",
    descriptionEn:
      "A machine translator with Arabic support; free tier, paid plans and an API.",
    tags: [FREE, PAID, API],
  },
  {
    name: "Microsoft Translator",
    arabicFirst: false,
    title: "مترجم Microsoft",
    titleEn: "Microsoft Translator",
    url: "https://www.bing.com/translator",
    category: "translation",
    kind: "service",
    license: FREE,
    maker: "مايكروسوفت",
    description:
      "خدمة ترجمة من Microsoft تدعم العربية، ومتاحة كواجهة API ضمن Azure.",
    descriptionEn:
      "Microsoft's translation service with Arabic support, also available as an Azure API.",
    tags: [FREE, API],
  },
  {
    name: "OPUS",
    arabicFirst: false,
    title: "OPUS للمدونات الموازية",
    titleEn: "OPUS parallel corpora",
    url: "https://opus.nlpl.eu/",
    category: "translation",
    kind: "dataset",
    license: "راجع ترخيص كل مدونة",
    maker: "جامعة هلسنكي",
    description:
      "أكبر مجموعة مفتوحة من المدونات الموازية لتدريب أنظمة الترجمة، وفيها أزواج عربية كثيرة.",
    descriptionEn:
      "The largest open collection of parallel corpora for training translation systems, with many Arabic pairs.",
    tags: [OPEN, FREE],
  },
  {
    name: "UN Parallel Corpus",
    arabicFirst: false,
    title: "مدونة الأمم المتحدة الموازية",
    titleEn: "United Nations Parallel Corpus",
    url: "https://conferences.unite.un.org/uncorpus",
    category: "translation",
    kind: "dataset",
    license: TERMS,
    maker: "الأمم المتحدة",
    description:
      "وثائق رسمية للأمم المتحدة بلغاتها الست ومنها العربية، مصفوفة جملةً بجملة.",
    descriptionEn:
      "Official UN documents in its six languages, including Arabic, aligned sentence by sentence.",
    tags: [FREE],
  },
  {
    name: "Argos Translate",
    arabicFirst: false,
    title: "Argos Translate",
    titleEn: "Argos Translate",
    url: "https://github.com/argosopentech/argos-translate",
    category: "translation",
    kind: "service",
    license: "MIT",
    description:
      "مكتبة ترجمة مفتوحة تعمل دون اتصال بالإنترنت، ولها حزم للعربية.",
    descriptionEn:
      "An open source offline translation library with Arabic language packages.",
    tags: [OPEN],
  },
  {
    name: "LibreTranslate",
    arabicFirst: false,
    title: "LibreTranslate",
    titleEn: "LibreTranslate",
    url: "https://libretranslate.com/",
    category: "translation",
    kind: "service",
    license: "AGPL-3.0",
    description:
      "واجهة API مفتوحة للترجمة الآلية يمكن استضافتها ذاتيًا، وتدعم العربية.",
    descriptionEn:
      "An open source, self-hostable machine translation API with Arabic support.",
    tags: [OPEN, API],
  },
  // ── أدوات القرآن والحديث ──
  {
    name: "Quran.com",
    title: "Quran.com",
    titleEn: "Quran.com",
    url: "https://quran.com/",
    category: "quran",
    kind: "service",
    license: FREE,
    maker: "مؤسسة القرآن",
    description:
      "منصة لقراءة القرآن الكريم والاستماع إليه، مع التفاسير والترجمات والبحث.",
    descriptionEn:
      "A platform to read and listen to the Quran, with tafsir, translations and search.",
    tags: [FREE],
  },
  {
    name: "Tanzil",
    title: "مشروع تنزيل",
    titleEn: "Tanzil",
    url: "https://tanzil.net/",
    category: "quran",
    kind: "service",
    license: TERMS,
    description:
      "نص قرآني موثّق بصيغ متعددة للتحميل، مع متصفح للمصحف والترجمات.",
    descriptionEn:
      "A verified Quran text in multiple downloadable formats, with a Quran browser and translations.",
    tags: [FREE],
  },
  {
    name: "Quranic Arabic Corpus",
    title: "المدونة القرآنية العربية",
    titleEn: "Quranic Arabic Corpus",
    url: "https://corpus.quran.com/",
    category: "quran",
    kind: "dataset",
    license: TERMS,
    maker: "جامعة ليدز",
    description: "مدونة قرآنية موسومة كلمةً بكلمة بالصرف والإعراب والنحو.",
    descriptionEn:
      "A word-by-word annotated corpus of the Quran: morphology, grammar and syntax.",
    tags: [FREE],
  },
  {
    name: "Sunnah.com",
    title: "Sunnah.com",
    titleEn: "Sunnah.com",
    url: "https://sunnah.com/",
    category: "quran",
    kind: "service",
    license: FREE,
    description:
      "موقع لكتب الحديث النبوي الرئيسة بالعربية والإنجليزية مع البحث والتخريج.",
    descriptionEn:
      "The major hadith collections in Arabic and English, with search and references.",
    tags: [FREE],
  },
  {
    name: "Dorar",
    title: "الدرر السنية",
    titleEn: "Dorar",
    url: "https://dorar.net/",
    category: "quran",
    kind: "service",
    license: FREE,
    description: "موسوعات حديثية وعلمية، منها موسوعة الحديث مع أحكام المحدثين.",
    descriptionEn:
      "Islamic scholarly encyclopedias, including a hadith encyclopedia with grading.",
    tags: [FREE],
  },
  {
    name: "HadeethEnc",
    title: "موسوعة الأحاديث النبوية",
    titleEn: "HadeethEnc",
    url: "https://hadeethenc.com/",
    category: "quran",
    kind: "service",
    license: FREE,
    description: "موسوعة لشرح الأحاديث النبوية وترجمتها إلى لغات كثيرة.",
    descriptionEn:
      "An encyclopedia that explains hadiths and translates them into many languages.",
    tags: [FREE],
  },
  {
    name: "QuranEnc",
    title: "موسوعة القرآن الكريم (ترجمات المعاني)",
    titleEn: "QuranEnc",
    url: "https://quranenc.com/",
    category: "quran",
    kind: "service",
    license: FREE,
    description:
      "ترجمات موثوقة لمعاني القرآن الكريم بلغات كثيرة، مع واجهة API.",
    descriptionEn:
      "Reviewed translations of the meanings of the Quran in many languages, with an API.",
    tags: [FREE, API],
  },
  {
    name: "Al Quran Cloud API",
    title: "Al Quran Cloud API",
    titleEn: "Al Quran Cloud API",
    url: "https://alquran.cloud/api",
    category: "quran",
    kind: "service",
    license: FREE,
    maker: "الشبكة الإسلامية (إسلاميك نتورك)",
    description: "واجهة API مجانية لنص القرآن والتلاوات الصوتية والترجمات.",
    descriptionEn:
      "A free API for Quran text, audio recitations and translations.",
    tags: [FREE, API],
  },
  {
    name: "Alfanous",
    title: "الفانوس",
    titleEn: "Alfanous",
    url: "https://github.com/Alfanous-team/alfanous",
    category: "quran",
    kind: "service",
    license: "LGPL-3.0",
    description:
      "محرك بحث مفتوح المصدر في القرآن الكريم يدعم البحث المتقدم بالعربية.",
    descriptionEn:
      "An open source Quran search engine with advanced Arabic search.",
    tags: [OPEN],
  },
  {
    name: "Quran JSON",
    title: "Quran JSON",
    titleEn: "Quran JSON",
    url: "https://github.com/semarketir/quranjson",
    category: "quran",
    kind: "dataset",
    license: "MIT",
    description:
      "نص القرآن الكريم بصيغة JSON (6236 آية و114 سورة) جاهز للاستخدام في التطبيقات.",
    descriptionEn:
      "The Quran text as JSON (6,236 verses, 114 surahs), ready for apps.",
    tags: [OPEN],
  },
  {
    name: "Shamela",
    title: "المكتبة الشاملة",
    titleEn: "Al-Maktaba Al-Shamela",
    url: "https://shamela.ws/",
    category: "quran",
    kind: "service",
    license: FREE,
    description:
      "مكتبة رقمية ضخمة لكتب التراث في الحديث والتفسير والفقه واللغة.",
    descriptionEn:
      "A large digital library of classical works in hadith, tafsir, fiqh and language.",
    tags: [FREE],
  },
  {
    name: "King Fahd Quran Complex",
    title: "مجمع الملك فهد لطباعة المصحف الشريف",
    titleEn: "King Fahd Glorious Quran Printing Complex",
    url: "https://qurancomplex.gov.sa/",
    category: "quran",
    kind: "service",
    license: TERMS,
    maker: "مجمع الملك فهد لطباعة المصحف الشريف",
    description:
      "الموقع الرسمي للمجمع: المصاحف الإلكترونية والخطوط القرآنية والتلاوات والترجمات.",
    descriptionEn:
      "The complex's official site: digital mushafs, Quranic fonts, recitations and translations.",
    tags: [FREE],
  },
  {
    name: "Tarteel",
    title: "ترتيل",
    titleEn: "Tarteel",
    url: "https://www.tarteel.ai/",
    category: "quran",
    kind: "service",
    license: "مجاني مع خطط مدفوعة",
    maker: "ترتيل",
    description:
      "تطبيق يستمع لتلاوتك ويساعدك على الحفظ وتصحيح الأخطاء بالذكاء الاصطناعي.",
    descriptionEn:
      "An app that listens to your recitation and helps with memorization and mistake detection.",
    tags: [FREE, PAID],
  },
  {
    name: "EveryAyah dataset",
    title: "بيانات EveryAyah الصوتية",
    titleEn: "EveryAyah dataset",
    url: "https://huggingface.co/datasets/tarteel-ai/everyayah",
    category: "quran",
    kind: "dataset",
    license: "راجع بطاقة البيانات",
    maker: "ترتيل",
    description:
      "تلاوات قرآنية مقسّمة آيةً آية مع نصها، لتدريب نماذج التعرف على التلاوة.",
    descriptionEn:
      "Quran recitations split per verse with their text, for training recitation recognition models.",
    tags: [FREE],
  },
  // ── المعاجم والمدونات ──
  {
    name: "Doha Historical Dictionary",
    title: "معجم الدوحة التاريخي للغة العربية",
    titleEn: "Doha Historical Dictionary of Arabic",
    url: "https://www.dohadictionary.org/",
    category: "lexicons",
    kind: "service",
    license: FREE,
    description:
      "معجم تاريخي يرصد ألفاظ العربية ومعانيها وتطورها عبر العصور مع الشواهد المؤرخة.",
    descriptionEn:
      "A historical dictionary tracing Arabic words, their meanings and their evolution with dated citations.",
    tags: [FREE],
  },
  {
    name: "OpenITI",
    title: "مبادرة النصوص الإسلامية المفتوحة (OpenITI)",
    titleEn: "OpenITI",
    url: "https://openiti.org/",
    category: "lexicons",
    kind: "dataset",
    license: "راجع ترخيص المدونة",
    description:
      "مدونة رقمية مفتوحة لآلاف الكتب العربية التراثية لأغراض البحث.",
    descriptionEn:
      "An open digital corpus of thousands of premodern Arabic books for research.",
    tags: [OPEN, FREE],
  },
  {
    name: "arabiCorpus",
    title: "arabiCorpus",
    titleEn: "arabiCorpus",
    url: "https://arabicorpus.byu.edu/",
    category: "lexicons",
    kind: "service",
    license: FREE,
    maker: "جامعة بريغهام يونغ",
    description:
      "أداة بحث في مدونة عربية كبيرة من الصحف والأدب والنصوص الكلاسيكية.",
    descriptionEn:
      "A search tool over a large Arabic corpus of newspapers, literature and classical texts.",
    tags: [FREE],
  },
  {
    name: "arTenTen",
    title: "مدونة arTenTen",
    titleEn: "arTenTen",
    url: "https://www.sketchengine.eu/artenten-arabic-corpus/",
    category: "lexicons",
    kind: "dataset",
    license: PAID,
    maker: "سكتش إنجن",
    description:
      "مدونة عربية ضخمة من نصوص الويب متاحة للبحث عبر Sketch Engine.",
    descriptionEn:
      "A very large Arabic web corpus searchable through Sketch Engine.",
    tags: [PAID],
  },
  {
    name: "Arabic Gigaword",
    title: "Arabic Gigaword",
    titleEn: "Arabic Gigaword (5th ed.)",
    url: "https://catalog.ldc.upenn.edu/LDC2011T11",
    category: "lexicons",
    kind: "dataset",
    license: PAID,
    maker: "اتحاد البيانات اللغوية، جامعة بنسلفانيا",
    description:
      "مدونة إخبارية عربية ضخمة من وكالات أنباء متعددة، متاحة بترخيص من LDC.",
    descriptionEn:
      "A large Arabic newswire corpus from multiple agencies, licensed through LDC.",
    tags: [PAID],
  },
  {
    name: "Arramooz",
    title: "الرموز",
    titleEn: "Arramooz",
    url: "https://github.com/linuxscout/arramooz",
    category: "lexicons",
    kind: "dataset",
    license: "GPL-2.0",
    maker: "طه زروقي",
    description:
      "قاموس عربي مفتوح للأفعال والأسماء وأدوات اللغة يخدم أنظمة التحليل الصرفي.",
    descriptionEn:
      "An open Arabic dictionary of verbs, nouns and particles for morphological analysis.",
    tags: [OPEN],
  },
  {
    name: "Arabic Stop Words",
    title: "قائمة الكلمات الشائعة العربية",
    titleEn: "Arabic Stop Words",
    url: "https://github.com/linuxscout/arabicstopwords",
    category: "lexicons",
    kind: "dataset",
    license: "راجع ترخيص المستودع",
    maker: "طه زروقي",
    description:
      "قائمة مصنفة بالكلمات الشائعة (حروف وضمائر وغيرها) مع تصريفاتها لاستخدامها في معالجة النص.",
    descriptionEn:
      "A classified list of Arabic stop words with their inflected forms for text processing.",
    tags: [OPEN],
  },
  // ── البيانات ──
  {
    name: "OSCAR",
    arabicFirst: false,
    title: "OSCAR",
    titleEn: "OSCAR",
    url: "https://oscar-project.org/",
    category: "data",
    kind: "dataset",
    license: "راجع شروط المشروع",
    description:
      "مدونة ضخمة متعددة اللغات مستخلصة من Common Crawl، فيها جزء عربي كبير لتدريب النماذج.",
    descriptionEn:
      "A huge multilingual corpus filtered from Common Crawl with a large Arabic portion for training models.",
    tags: [FREE],
  },
  {
    name: "Arabic Wikipedia dumps",
    title: "نسخ ويكيبيديا العربية",
    titleEn: "Arabic Wikipedia dumps",
    url: "https://dumps.wikimedia.org/arwiki/",
    category: "data",
    kind: "dataset",
    license: "CC BY-SA",
    maker: "مؤسسة ويكيميديا",
    description:
      "نسخ كاملة قابلة للتحميل من مقالات ويكيبيديا العربية، مصدر شائع لبيانات التدريب.",
    descriptionEn:
      "Full downloadable dumps of Arabic Wikipedia, a common source of training data.",
    tags: [OPEN, FREE],
  },
  {
    name: "101 Billion Arabic Words",
    title: "101 مليار كلمة عربية",
    titleEn: "101 Billion Arabic Words",
    url: "https://huggingface.co/datasets/ClusterlabAi/101_billion_arabic_words_dataset",
    category: "data",
    kind: "dataset",
    license: "Apache-2.0",
    maker: "كلاستر لاب",
    description:
      "مجموعة بيانات نصية عربية ضخمة منظفة من الويب لتدريب النماذج اللغوية.",
    descriptionEn:
      "A large cleaned Arabic web text dataset for training language models.",
    tags: [OPEN],
  },
  {
    name: "CulturaX",
    arabicFirst: false,
    title: "CulturaX",
    titleEn: "CulturaX",
    url: "https://huggingface.co/datasets/uonlp/CulturaX",
    category: "data",
    kind: "dataset",
    license: "راجع بطاقة البيانات",
    description:
      "مدونة نصية متعددة اللغات (167 لغة) منظفة ومزالة التكرار، تشمل العربية.",
    descriptionEn:
      "A cleaned, deduplicated multilingual text corpus (167 languages), including Arabic.",
    tags: [FREE],
  },
  {
    name: "ArabicMMLU",
    title: "ArabicMMLU",
    titleEn: "ArabicMMLU",
    url: "https://huggingface.co/datasets/MBZUAI/ArabicMMLU",
    category: "data",
    kind: "dataset",
    license: "CC-BY-NC-4.0",
    maker: "جامعة محمد بن زايد للذكاء الاصطناعي",
    description:
      "أسئلة اختيار من متعدد من مناهج دراسية عربية لتقييم معرفة النماذج اللغوية.",
    descriptionEn:
      "Multiple-choice questions from Arab school curricula to evaluate language model knowledge.",
    tags: [FREE],
  },
  {
    name: "SaudiNewsNet",
    title: "SaudiNewsNet",
    titleEn: "SaudiNewsNet",
    url: "https://github.com/inparallel/SaudiNewsNet",
    category: "data",
    kind: "dataset",
    license: "راجع ترخيص المستودع",
    description: "مقالات إخبارية عربية من صحف سعودية مع بياناتها الوصفية.",
    descriptionEn:
      "Arabic news articles from Saudi newspapers with their metadata.",
    tags: [FREE],
  },
  {
    name: "ANERcorp",
    title: "ANERcorp للكيانات المسماة",
    titleEn: "ANERcorp",
    url: "https://camel.abudhabi.nyu.edu/anercorp/",
    category: "data",
    kind: "dataset",
    license: TERMS,
    maker: "مختبر كامل، جامعة نيويورك أبوظبي",
    description:
      "مدونة عربية موسومة بالكيانات المسماة (أشخاص وأماكن ومنظمات) بتقسيمات تدريب واختبار موحدة.",
    descriptionEn:
      "An Arabic corpus annotated with named entities (people, places, organizations) with standard splits.",
    tags: [FREE],
  },
  // ── النماذج ──
  {
    name: "Fanar",
    title: "فَنار",
    titleEn: "Fanar",
    url: "https://fanar.qa/",
    category: "models",
    kind: "service",
    license: TERMS,
    maker: "معهد قطر لبحوث الحوسبة",
    description:
      "منصة ذكاء اصطناعي توليدي عربية للمحادثة مبنية على نماذج فنار.",
    descriptionEn:
      "An Arabic generative AI chat platform built on the Fanar models.",
    tags: [FREE],
  },
  {
    name: "AraBERT",
    title: "AraBERT",
    titleEn: "AraBERT",
    url: "https://github.com/aub-mind/arabert",
    category: "models",
    kind: "service",
    license: "راجع ترخيص المستودع",
    maker: "مختبر مايند، الجامعة الأمريكية في بيروت",
    description:
      "مستودع نماذج AraBERT وAraGPT2 وAraELECTRA المدرّبة مسبقًا للعربية مع أدوات المعالجة.",
    descriptionEn:
      "The repository for the pretrained Arabic AraBERT, AraGPT2 and AraELECTRA models and preprocessing tools.",
    tags: [OPEN],
  },
  {
    name: "CAMeLBERT",
    title: "CAMeLBERT",
    titleEn: "CAMeLBERT",
    url: "https://github.com/CAMeL-Lab/CAMeLBERT",
    category: "models",
    kind: "service",
    license: "راجع ترخيص المستودع",
    maker: "مختبر كامل، جامعة نيويورك أبوظبي",
    description:
      "شيفرة ونماذج CAMeLBERT المدرّبة على الفصحى واللهجات والعربية الكلاسيكية.",
    descriptionEn:
      "Code and models for CAMeLBERT, pretrained on MSA, dialectal and classical Arabic.",
    tags: [OPEN],
  },
  // ── الخطوط ولوحات المفاتيح ──
  {
    name: "IBM Plex Sans Arabic",
    arabicFirst: false,
    title: "IBM Plex Sans Arabic",
    titleEn: "IBM Plex Sans Arabic",
    url: "https://github.com/IBM/plex",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "آي بي إم",
    description:
      "خط عربي حديث بلا زوائد ضمن عائلة IBM Plex، مناسب للواجهات والنصوص الطويلة.",
    descriptionEn:
      "A modern sans-serif Arabic typeface in the IBM Plex family, suited to interfaces and long text.",
    tags: [OPEN, FREE],
  },
  {
    name: "Mada font",
    title: "خط مدى",
    titleEn: "Mada",
    url: "https://github.com/aliftype/mada",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "خالد حسني",
    description:
      "خط عربي هندسي معاصر بأوزان متعددة، متاح أيضًا في Google Fonts.",
    descriptionEn:
      "A contemporary geometric Arabic typeface in multiple weights, also on Google Fonts.",
    tags: [OPEN, FREE],
  },
  {
    name: "Cairo font",
    title: "خط القاهرة",
    titleEn: "Cairo",
    url: "https://github.com/Gue3bara/Cairo",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "محمد جابر",
    description:
      "خط عربي ولاتيني معاصر بأوزان متغيرة، من أشهر خطوط الويب العربية.",
    descriptionEn:
      "A contemporary Arabic and Latin variable typeface, one of the most used Arabic web fonts.",
    tags: [OPEN, FREE],
  },
  {
    name: "Tajawal font",
    title: "خط تجوال",
    titleEn: "Tajawal",
    url: "https://fonts.google.com/specimen/Tajawal",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "بطرس للخطوط",
    description: "خط عربي بلا زوائد بسبعة أوزان، مجاني عبر Google Fonts.",
    descriptionEn:
      "A sans-serif Arabic typeface in seven weights, free on Google Fonts.",
    tags: [FREE],
  },
  {
    name: "Almarai font",
    title: "خط المراعي",
    titleEn: "Almarai",
    url: "https://fonts.google.com/specimen/Almarai",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "بطرس للخطوط",
    description:
      "خط عربي واضح وحديث مناسب للعناوين والواجهات، مجاني عبر Google Fonts.",
    descriptionEn:
      "A clear modern Arabic typeface for headings and interfaces, free on Google Fonts.",
    tags: [FREE],
  },
  {
    name: "Scheherazade New",
    title: "خط شهرزاد الجديد",
    titleEn: "Scheherazade New",
    url: "https://software.sil.org/scheherazade/",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "منظمة سيل الدولية",
    description:
      "خط نسخ تقليدي بدعم واسع لحروف العربية والحركات ولغات تكتب بالحرف العربي.",
    descriptionEn:
      "A traditional Naskh typeface with broad support for Arabic letters, diacritics and Arabic-script languages.",
    tags: [OPEN, FREE],
  },
  {
    name: "Lateef",
    arabicFirst: false,
    title: "خط لطيف",
    titleEn: "Lateef",
    url: "https://software.sil.org/lateef/",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "منظمة سيل الدولية",
    description:
      "خط عربي بأسلوب النسخ السندي، مناسب للنصوص الطويلة ولغات جنوب آسيا.",
    descriptionEn:
      "An Arabic typeface in the Sindhi Naskh style, for long texts and South Asian languages.",
    tags: [OPEN, FREE],
  },
  {
    name: "Reem Kufi",
    title: "خط ريم الكوفي",
    titleEn: "Reem Kufi",
    url: "https://github.com/aliftype/reem-kufi",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "خالد حسني",
    description:
      "خط كوفي حديث مبني على الكوفي الفاطمي، مناسب للعناوين والشعارات.",
    descriptionEn:
      "A modern Kufic typeface based on Fatimid Kufic, for headings and logos.",
    tags: [OPEN, FREE],
  },
  {
    name: "Noto Kufi Arabic",
    arabicFirst: false,
    title: "Noto Kufi Arabic",
    titleEn: "Noto Kufi Arabic",
    url: "https://fonts.google.com/noto/specimen/Noto+Kufi+Arabic",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "جوجل",
    description: "خط كوفي من عائلة Noto بأوزان متعددة، مجاني عبر Google Fonts.",
    descriptionEn:
      "A Kufi typeface from the Noto family in multiple weights, free on Google Fonts.",
    tags: [FREE],
  },
  {
    name: "Noto Sans Arabic",
    arabicFirst: false,
    title: "Noto Sans Arabic",
    titleEn: "Noto Sans Arabic",
    url: "https://fonts.google.com/noto/specimen/Noto+Sans+Arabic",
    category: "fonts",
    kind: "service",
    license: "OFL-1.1",
    maker: "جوجل",
    description:
      "خط عربي بلا زوائد من عائلة Noto للواجهات والأجهزة، مجاني عبر Google Fonts.",
    descriptionEn:
      "A sans-serif Arabic typeface from the Noto family for UIs and devices, free on Google Fonts.",
    tags: [FREE],
  },
  {
    name: "Yamli",
    title: "يملي",
    titleEn: "Yamli",
    url: "https://www.yamli.com/",
    category: "fonts",
    kind: "service",
    license: FREE,
    description:
      "لوحة مفاتيح ذكية تحوّل الكتابة بالحروف اللاتينية (الفرانكو) إلى حروف عربية.",
    descriptionEn:
      "A smart keyboard that converts Arabic typed in Latin letters (Arabizi) into Arabic script.",
    tags: [FREE],
  },
  {
    name: "Keyman Arabic keyboard",
    arabicFirst: false,
    title: "لوحة مفاتيح Keyman العربية",
    titleEn: "Keyman Arabic (101) keyboard",
    url: "https://keyman.com/arabic/",
    category: "fonts",
    kind: "service",
    license: FREE,
    maker: "منظمة سيل الدولية",
    description:
      "لوحة المفاتيح العربية القياسية (101) مجانًا عبر Keyman لأنظمة Windows وmacOS وLinux والجوال والويب.",
    descriptionEn:
      "The standard Arabic (101) keyboard, free through Keyman for Windows, macOS, Linux, mobile and the web.",
    tags: [OPEN, FREE],
  },
  {
    name: "Lexilogos Arabic keyboard",
    arabicFirst: false,
    title: "لوحة مفاتيح Lexilogos العربية",
    titleEn: "Lexilogos Arabic keyboard",
    url: "https://www.lexilogos.com/keyboard/arabic.htm",
    category: "fonts",
    kind: "service",
    license: FREE,
    description:
      "لوحة مفاتيح عربية على الويب للكتابة بالعربية من أي جهاز دون تثبيت.",
    descriptionEn:
      "An online Arabic keyboard to type Arabic from any device without installing anything.",
    tags: [FREE],
  },
  // ── التعليم ──
  {
    name: "Edraak",
    arabicFirst: false,
    title: "إدراك",
    titleEn: "Edraak",
    url: "https://www.edraak.org/",
    category: "education",
    kind: "service",
    license: FREE,
    maker: "مؤسسة الملكة رانيا",
    description:
      "منصة دورات مجانية باللغة العربية عبر الإنترنت في مجالات كثيرة.",
    descriptionEn:
      "A platform of free online courses in Arabic across many subjects.",
    tags: [FREE],
  },
  {
    name: "Madrasa",
    arabicFirst: false,
    title: "مدرسة",
    titleEn: "Madrasa",
    url: "https://madrasa.org/",
    category: "education",
    kind: "service",
    license: FREE,
    maker: "مبادرات محمد بن راشد آل مكتوم العالمية",
    description:
      "منصة تعليمية مجانية بآلاف الدروس المرئية بالعربية في العلوم والرياضيات.",
    descriptionEn:
      "A free education platform with thousands of Arabic video lessons in science and maths.",
    tags: [FREE],
  },
  {
    name: "Duolingo Arabic",
    arabicFirst: false,
    title: "تعلّم العربية مع Duolingo",
    titleEn: "Duolingo Arabic",
    url: "https://www.duolingo.com/course/ar/en/Learn-Arabic",
    category: "education",
    kind: "service",
    license: "مجاني مع خطط مدفوعة",
    maker: "دولينجو",
    description:
      "دورة لتعلّم العربية للمبتدئين الناطقين بالإنجليزية عبر تمارين قصيرة يومية.",
    descriptionEn:
      "An Arabic course for English-speaking beginners through short daily exercises.",
    tags: [FREE, PAID],
  },
  {
    name: "Madinah Arabic",
    title: "Madinah Arabic",
    titleEn: "Madinah Arabic",
    url: "https://www.madinaharabic.com/",
    category: "education",
    kind: "service",
    license: "مجاني مع خطط مدفوعة",
    description:
      "دروس لتعلم العربية والقرآن عبر الإنترنت لغير الناطقين بها، مع معلمين.",
    descriptionEn:
      "Online Arabic and Quran lessons for non-native speakers, with teachers.",
    tags: [FREE, PAID],
  },
  {
    name: "Arabic Online",
    title: "Arabic Online",
    titleEn: "Arabic Online",
    url: "https://www.arabiconline.eu/",
    category: "education",
    kind: "service",
    license: PAID,
    description:
      "منهج تفاعلي عبر الإنترنت لتعلم العربية الفصحى لغير الناطقين بها من المبتدئ إلى المتقدم.",
    descriptionEn:
      "An interactive online course for learning Modern Standard Arabic from beginner to advanced.",
    tags: [PAID],
  },
  {
    name: "LingQ Arabic",
    arabicFirst: false,
    title: "تعلّم العربية مع LingQ",
    titleEn: "LingQ Arabic",
    url: "https://www.lingq.com/en/learn-arabic-online/",
    category: "education",
    kind: "service",
    license: "مجاني مع خطط مدفوعة",
    maker: "لينغكيو",
    description:
      "تعلم العربية بالقراءة والاستماع لمحتوى حقيقي مع بناء المفردات.",
    descriptionEn:
      "Learn Arabic by reading and listening to real content while building vocabulary.",
    tags: [FREE, PAID],
  },
  // ── التعريب وRTL ──
  {
    name: "RTLCSS",
    title: "RTLCSS",
    titleEn: "RTLCSS",
    url: "https://rtlcss.com/",
    category: "rtl",
    kind: "service",
    license: "MIT",
    maker: "محمد يونس",
    description:
      "أداة تحوّل ملفات CSS المكتوبة من اليسار لليمين إلى نسخ من اليمين لليسار تلقائيًا.",
    descriptionEn:
      "A tool that automatically converts left-to-right CSS into right-to-left.",
    tags: [OPEN],
  },
  {
    name: "RTL Styling 101",
    title: "دليل RTL Styling 101",
    titleEn: "RTL Styling 101",
    url: "https://rtlstyling.com/",
    category: "rtl",
    kind: "service",
    license: FREE,
    maker: "أحمد شديد",
    description: "دليل عملي شامل لتنسيق واجهات الويب من اليمين لليسار بـ CSS.",
    descriptionEn:
      "A practical, in-depth guide to styling right-to-left web interfaces with CSS.",
    tags: [FREE],
  },
  {
    name: "W3C HTML dir guide",
    arabicFirst: false,
    title: "إرشادات W3C للنص من اليمين لليسار في HTML",
    titleEn: "W3C: Structural markup and right-to-left text in HTML",
    url: "https://www.w3.org/International/questions/qa-html-dir",
    category: "rtl",
    kind: "service",
    license: FREE,
    maker: "اتحاد شبكة الويب العالمية",
    description:
      "إرشادات W3C الرسمية لاستخدام dir وlang في صفحات HTML العربية.",
    descriptionEn:
      "Official W3C guidance on using dir and lang in right-to-left HTML pages.",
    tags: [FREE],
  },
  {
    name: "Unicode Bidirectional Algorithm",
    arabicFirst: false,
    title: "خوارزمية يونيكود ثنائية الاتجاه (UAX #9)",
    titleEn: "Unicode Bidirectional Algorithm (UAX #9)",
    url: "https://www.unicode.org/reports/tr9/",
    category: "rtl",
    kind: "service",
    license: FREE,
    maker: "اتحاد يونيكود",
    description:
      "المواصفة الرسمية لعرض النصوص التي تمزج العربية بالإنجليزية والأرقام بالترتيب الصحيح.",
    descriptionEn:
      "The official specification for displaying text that mixes Arabic, Latin and numbers in the right order.",
    tags: [FREE],
  },
  {
    name: "Material bidirectionality",
    arabicFirst: false,
    title: "Material Design: ثنائية الاتجاه",
    titleEn: "Material Design: Bidirectionality",
    url: "https://m2.material.io/design/usability/bidirectionality.html",
    category: "rtl",
    kind: "service",
    license: FREE,
    maker: "جوجل",
    description:
      "إرشادات Google لعكس الواجهات والأيقونات والتنقل في التطبيقات العربية.",
    descriptionEn:
      "Google's guidance on mirroring layouts, icons and navigation for RTL apps.",
    tags: [FREE],
  },
  {
    name: "Apple HIG right to left",
    arabicFirst: false,
    title: "إرشادات Apple للواجهات من اليمين لليسار",
    titleEn: "Apple HIG: Right to left",
    url: "https://developer.apple.com/design/human-interface-guidelines/right-to-left",
    category: "rtl",
    kind: "service",
    license: FREE,
    maker: "آبل",
    description:
      "إرشادات Apple لتصميم تطبيقات iOS وmacOS باللغات التي تُكتب من اليمين لليسار.",
    descriptionEn:
      "Apple's guidelines for designing iOS and macOS apps in right-to-left languages.",
    tags: [FREE],
  },
  {
    name: "Android RTL and languages",
    arabicFirst: false,
    title: "دعم اللغات وRTL في Android",
    titleEn: "Android: Support different languages and cultures",
    url: "https://developer.android.com/training/basics/supporting-devices/languages",
    category: "rtl",
    kind: "service",
    license: FREE,
    maker: "جوجل",
    description:
      "توثيق Android الرسمي لتعريب التطبيقات ودعم التخطيط من اليمين لليسار.",
    descriptionEn:
      "Official Android docs on localizing apps and supporting right-to-left layouts.",
    tags: [FREE],
  },
  {
    name: "MDN CSS logical properties",
    arabicFirst: false,
    title: "خصائص CSS المنطقية (MDN)",
    titleEn: "MDN: CSS logical properties",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values",
    category: "rtl",
    kind: "service",
    license: FREE,
    maker: "موزيلا",
    description:
      "شرح الخصائص المنطقية في CSS مثل margin-inline-start التي تجعل الواجهة تعمل بالاتجاهين.",
    descriptionEn:
      "Explains CSS logical properties such as margin-inline-start that make layouts work in both directions.",
    tags: [FREE],
  },
  {
    name: "GNU FriBidi",
    arabicFirst: false,
    title: "GNU FriBidi",
    titleEn: "GNU FriBidi",
    url: "https://github.com/fribidi/fribidi",
    category: "rtl",
    kind: "service",
    license: "LGPL-2.1",
    description:
      "مكتبة مفتوحة تطبق خوارزمية يونيكود ثنائية الاتجاه، وتستخدمها أنظمة لينكس وبرامج كثيرة.",
    descriptionEn:
      "An open library implementing the Unicode Bidirectional Algorithm, used across Linux software.",
    tags: [OPEN],
  },
  {
    name: "HarfBuzz",
    arabicFirst: false,
    title: "HarfBuzz",
    titleEn: "HarfBuzz",
    url: "https://harfbuzz.github.io/",
    category: "rtl",
    kind: "service",
    license: "MIT",
    description:
      "محرّك تشكيل النصوص الذي يربط الحروف العربية ويعرضها في المتصفحات وأنظمة التشغيل.",
    descriptionEn:
      "The text shaping engine that joins and renders Arabic letters in browsers and operating systems.",
    tags: [OPEN],
  },
  {
    name: "Python Arabic Reshaper",
    title: "Python Arabic Reshaper",
    titleEn: "Python Arabic Reshaper",
    url: "https://github.com/mpcabd/python-arabic-reshaper",
    category: "rtl",
    kind: "service",
    license: "MIT",
    maker: "عبدالله دياب",
    description:
      "مكتبة Python تعيد وصل الحروف العربية لعرضها صحيحًا في البيئات التي لا تدعم العربية.",
    descriptionEn:
      "A Python library that reconnects Arabic letters so text renders correctly where Arabic shaping is missing.",
    tags: [OPEN],
  },
  {
    name: "Arabeyes",
    title: "عربآيز",
    titleEn: "Arabeyes",
    url: "https://www.arabeyes.org/",
    category: "rtl",
    kind: "service",
    license: FREE,
    description:
      "مشروع مجتمعي قديم لتعريب البرمجيات الحرة ومفتوحة المصدر ودعم العربية فيها.",
    descriptionEn:
      "A long-running community project localizing free and open source software into Arabic.",
    tags: [OPEN, FREE],
  },
];

/** Extra Hugging Face models, seeded with live metadata like hfIds. */
export const hfDirectory: Record<string, string> = {
  "FreedomIntelligence/AceGPT-v2-8B-Chat": "models",
  "aubmindlab/bert-large-arabertv02": "models",
  "UBC-NLP/MARBERTv2": "models",
  "CAMeL-Lab/bert-base-arabic-camelbert-msa": "models",
  "inception42/jais-family-6p7b-chat": "models",
  "QCRI/Fanar-1-9B-Instruct": "models",
  "MBZUAI-Paris/Atlas-Chat-9B": "models",
  "CAMeL-Lab/arabart-qalb15-gec-ged-13": "proofreading",
  "NAMAA-Space/Qari-OCR-0.1-VL-2B-Instruct": "ocr",
  "openai/whisper-large-v3": "speech",
  "facebook/mms-1b-all": "speech",
  "facebook/nllb-200-distilled-600M": "translation",
  "facebook/seamless-m4t-v2-large": "translation",
  "tarteel-ai/whisper-base-ar-quran": "quran",
};
