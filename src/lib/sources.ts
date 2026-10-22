// External Arabic-language resources shown in the «مصادر» section of the home page.
// Every link was checked manually (HTTP 200) on 2026-10-22. Keep entries real and
// official; do not add anything that cannot be verified.

export type Source = {
  name: string;
  description: string;
  href: string;
};

export type SourceGroup = {
  title: string;
  items: Source[];
};

export const SOURCE_GROUPS: SourceGroup[] = [
  {
    title: "المعاجم",
    items: [
      {
        name: "معجم الدوحة التاريخي",
        description: "تاريخ ألفاظ العربية ومعانيها عبر العصور.",
        href: "https://www.dohadictionary.org/",
      },
      {
        name: "معجم الرياض",
        description: "معجم الرياض للغة العربية المعاصرة.",
        href: "https://dictionary.ksaa.gov.sa/",
      },
      {
        name: "سِوار",
        description: "منصة المعاجم والموارد اللغوية من مجمع الملك سلمان.",
        href: "https://siwar.ksaa.gov.sa/",
      },
    ],
  },
  {
    title: "المجامع والهيئات",
    items: [
      {
        name: "مجمع الملك سلمان",
        description: "مجمع الملك سلمان العالمي للغة العربية.",
        href: "https://ksaa.gov.sa/ar",
      },
      {
        name: "مجمع القاهرة",
        description: "مجمع اللغة العربية بالقاهرة.",
        href: "https://www.arabicacademy.gov.eg/ar",
      },
      {
        name: "مجمع دمشق",
        description: "مجمع اللغة العربية بدمشق.",
        href: "https://arabacademy-sy.org/",
      },
      {
        name: "مجمع الشارقة",
        description: "مجمع اللغة العربية بالشارقة.",
        href: "https://www.alashj.ae/",
      },
      {
        name: "مركز أبوظبي",
        description: "مركز أبوظبي للغة العربية.",
        href: "https://alc.ae/ar",
      },
      {
        name: "الألكسو",
        description: "المنظمة العربية للتربية والثقافة والعلوم.",
        href: "https://www.alecso.org/nsite/ar/",
      },
    ],
  },
  {
    title: "الأدوات والمعالجة",
    items: [
      {
        name: "بلسم",
        description: "منصة معيارية لتقييم نماذج الذكاء الاصطناعي للعربية.",
        href: "https://benchmarks.ksaa.gov.sa/b/balsam",
      },
      {
        name: "مركز ذكاء العربية",
        description: "مركز مجمع الملك سلمان للذكاء الاصطناعي العربي.",
        href: "https://arai.ksaa.gov.sa/",
      },
      {
        name: "كامل تولز",
        description:
          "أدوات معالجة العربية من مختبر كامل بجامعة نيويورك أبوظبي.",
        href: "https://github.com/CAMeL-Lab/camel_tools",
      },
      {
        name: "فراسة",
        description: "أدوات تحليل النص العربي من معهد قطر لبحوث الحوسبة.",
        href: "https://farasa.qcri.org/",
      },
      {
        name: "مشكال",
        description: "برنامج مفتوح المصدر لتشكيل النص العربي.",
        href: "https://github.com/linuxscout/mishkal",
      },
      {
        name: "قطرب",
        description: "برنامج مفتوح المصدر لتصريف الأفعال العربية.",
        href: "https://github.com/linuxscout/qutrub",
      },
    ],
  },
  {
    title: "المدونات والبيانات",
    items: [
      {
        name: "فلك",
        description: "منصة المدونات اللغوية من مجمع الملك سلمان.",
        href: "https://falak.ksaa.gov.sa/",
      },
      {
        name: "مصادر",
        description: "فهرس مفتوح لمجموعات البيانات العربية.",
        href: "https://arbml.github.io/masader/",
      },
      {
        name: "المدونة القرآنية",
        description: "إعراب القرآن الكريم وصرفه كلمةً كلمة.",
        href: "https://corpus.quran.com/",
      },
      {
        name: "النصوص الإسلامية المفتوحة",
        description: "مدونة رقمية مفتوحة لنصوص التراث العربي.",
        href: "https://openiti.org/",
      },
    ],
  },
  {
    title: "المكتبات والتراث",
    items: [
      {
        name: "المكتبة الشاملة",
        description: "مكتبة رقمية لكتب التراث العربي والإسلامي.",
        href: "https://shamela.ws/",
      },
      {
        name: "المكتبة الوقفية",
        description: "كتب ومخطوطات مصورة للتحميل المجاني.",
        href: "https://waqfeya.net/",
      },
      {
        name: "المكتبة الرقمية للمجمع",
        description: "إصدارات مجمع الملك سلمان العالمي للغة العربية.",
        href: "https://library.ksaa.gov.sa/index",
      },
      {
        name: "الديوان",
        description: "موسوعة الشعر العربي قديمه وحديثه.",
        href: "https://www.aldiwan.net/",
      },
      {
        name: "مركز الملك فيصل",
        description: "مركز الملك فيصل للبحوث والدراسات الإسلامية.",
        href: "https://www.kfcris.com/",
      },
    ],
  },
  {
    title: "منصات التعلم",
    items: [
      {
        name: "أهلًا وسهلًا",
        description: "منصة مجمع الملك سلمان لتعليم العربية.",
        href: "https://ahlan.ksaa.gov.sa/",
      },
      {
        name: "المستشار اللغوي",
        description: "منصة للاستشارات اللغوية والإجابة عن الأسئلة.",
        href: "https://almustashar.ksaa.gov.sa/",
      },
      {
        name: "رواق",
        description: "المنصة العربية للتعليم المفتوح.",
        href: "https://rwaq.org/",
      },
      {
        name: "إدراك",
        description: "منصة عربية للمساقات الإلكترونية المفتوحة.",
        href: "https://www.edraak.org/",
      },
    ],
  },
];
