// Verified events collected from the entities' official X accounts and
// official sites. Every row has a source; coordinates are set only when the
// venue is published and located on OpenStreetMap. Dates are Gregorian and
// date-only (stored at 12:00 UTC so the calendar day is stable).
export type VerifiedEvent = {
  id: string;
  academyId: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  type: "conference" | "expo" | "meetup" | "workshop" | "webinar";
  startsAt: string;
  endsAt?: string;
  timezone: string;
  online: boolean;
  venue: string;
  city: string;
  country: string;
  lat: number | null;
  lng: number | null;
  coordSource: string | null;
  url: string;
  sourceUrl: string;
};
const day = (d: string) => `${d}T12:00:00Z`;
export const eventSeed: VerifiedEvent[] = [
  {
    id: "ksaa-arabic-in-hajj-symposium-2026",
    academyId: "king-salman-global-academy",
    title: "ندوة «اللغة العربية في الحج: تواصل عالمي وتمكين حضاري»",
    titleEn: "Symposium: Arabic in Hajj — global communication and civilisational empowerment",
    description:
      "ندوة علمية يشارك فيها مجمع الملك سلمان العالمي للغة العربية بالتعاون مع وزارة الحج والعمرة وجامعة الملك عبدالعزيز ممثلةً في وقف لغة القرآن الكريم.",
    descriptionEn:
      "A scholarly symposium with KSAA, the Ministry of Hajj and Umrah and King Abdulaziz University (Quran Language Endowment).",
    type: "conference",
    startsAt: day("2026-10-29"),
    timezone: "Asia/Riyadh",
    online: false,
    venue: "جامعة الملك عبدالعزيز - مركز الملك فيصل للمؤتمرات",
    city: "جدة",
    country: "السعودية",
    lat: null,
    lng: null,
    coordSource: null,
    url: "https://x.com/KSGAFAL/status/2112219552142475523",
    sourceUrl: "https://x.com/KSGAFAL/status/2112219552142475523",
  },
  {
    id: "ksaa-falconry-terms-dictionary-session-2026",
    academyId: "king-salman-global-academy",
    title: "جلسة حوارية: رحلة «معجم مصطلحات الصقور»",
    titleEn: "Panel: the journey of the Falconry Terms Dictionary",
    description:
      "جلسة حوارية للمجمع ضمن البرنامج المصاحب لمعرض الصقور والصيد السعودي الدولي 2026م عن معجم مصطلحات الصقور وتطويره في البيئة الرقمية.",
    descriptionEn:
      "A KSAA panel in the side programme of the Saudi International Falcons and Hunting Exhibition 2026 on the Falconry Terms Dictionary.",
    type: "meetup",
    startsAt: day("2026-10-08"),
    timezone: "Asia/Riyadh",
    online: false,
    venue: "معرض الصقور والصيد السعودي الدولي 2026م",
    city: "ملهم",
    country: "السعودية",
    lat: null,
    lng: null,
    coordSource: null,
    url: "https://x.com/KSGAFAL/status/2108183286354743358",
    sourceUrl: "https://x.com/KSGAFAL/status/2108183286354743358",
  },
  {
    id: "ksaa-arabic-month-kazakhstan-2026",
    academyId: "king-salman-global-academy",
    title: "شهر اللغة العربية في جمهورية كازاخستان",
    titleEn: "Arabic Language Month in Kazakhstan",
    description:
      "برنامج ينظمه المجمع بمشاركة جهات وجامعات سعودية وكازاخية، يتضمن دورات تدريبية وملتقى علميًا ودوري الألعاب اللغوية وزيارات علمية.",
    descriptionEn:
      "A KSAA programme with Saudi and Kazakh partners: training courses, a scholarly forum, language games and academic visits.",
    type: "meetup",
    startsAt: day("2026-09-27"),
    endsAt: day("2026-10-23"),
    timezone: "Asia/Almaty",
    online: false,
    venue: "",
    city: "ألماتي",
    country: "كازاخستان",
    lat: null,
    lng: null,
    coordSource: null,
    url: "https://x.com/KSGAFAL/status/2109667910792950262",
    sourceUrl: "https://x.com/KSGAFAL/status/2109667910792950262",
  },
  {
    id: "alc-poetic-rhythms-workshop-2026",
    academyId: "abu-dhabi-arabic-language-centre",
    title: "ورشة «إيقاعات شعرية» ضمن برنامج قلم للكتابة الإبداعية",
    titleEn: "“Poetic Rhythms” workshop (Qalam creative writing programme)",
    description:
      "ورشة لكتابة الشعر العربي الفصيح بإشراف الشاعر عبدالرحمن الحميري وبالتعاون مع منصة «فعولن»، في ثمانية لقاءات حضورية في مواقع مختلفة بين أبوظبي والعين.",
    descriptionEn:
      "A classical Arabic poetry workshop led by poet Abdulrahman Al Humairi with the Faoulon platform: eight in-person sessions across Abu Dhabi and Al Ain.",
    type: "workshop",
    startsAt: day("2026-10-23"),
    endsAt: day("2026-12-19"),
    timezone: "Asia/Dubai",
    online: false,
    venue: "مواقع مختلفة بين أبوظبي والعين",
    city: "أبوظبي",
    country: "الإمارات",
    lat: null,
    lng: null,
    coordSource: null,
    url: "https://alc.ae/ar/%D8%A7%D9%84%D8%A5%D8%B9%D9%84%D8%A7%D9%85/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/%D9%85%D8%B1%D9%83%D8%B2-%D8%A3%D8%A8%D9%88%D8%B8%D8%A8%D9%8A-%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-%D9%8A%D9%81%D8%AA%D8%AD-%D8%A8%D8%A7%D8%A8-%D8%A7%D9%84%D8%AA%D8%B3%D8%AC%D9%8A%D9%84-%D9%81%D9%8A-%D9%88%D8%B1%D8%B4%D8%A9-%D8%A5%D9%8A%D9%82%D8%A7%D8%B9%D8%A7%D8%AA-%D8%B4%D8%B9%D8%B1%D9%8A%D8%A9/",
    sourceUrl: "https://x.com/AbuDhabiALC/status/2111780489824805343",
  },
  {
    id: "alc-how-a-story-is-built-session-2026",
    academyId: "abu-dhabi-arabic-language-centre",
    title: "جلسة افتراضية: «كيف تُبنى الحكاية؟ عناصر السرد والاختيارات التي تشكل النص»",
    titleEn: "Online session: How is a story built?",
    description:
      "جلسة افتراضية ضمن «ورشة الكتابة الإبداعية» لمركز أبوظبي للغة العربية عن عناصر السرد في الكتابة الروائية.",
    descriptionEn:
      "An online session in the Abu Dhabi Arabic Language Centre's creative writing workshop on narrative elements.",
    type: "webinar",
    startsAt: day("2026-10-14"),
    timezone: "Asia/Dubai",
    online: true,
    venue: "",
    city: "",
    country: "",
    lat: null,
    lng: null,
    coordSource: null,
    url: "https://x.com/AbuDhabiALC/status/2108468580560072716",
    sourceUrl: "https://x.com/AbuDhabiALC/status/2108468580560072716",
  },
  {
    id: "abu-dhabi-international-book-fair-2026",
    academyId: "abu-dhabi-arabic-language-centre",
    title: "معرض أبوظبي الدولي للكتاب 2026 (الدورة 35)",
    titleEn: "Abu Dhabi International Book Fair 2026 (35th edition)",
    description:
      "الدورة الخامسة والثلاثون من المعرض الذي ينظمه مركز أبوظبي للغة العربية، تحت شعار «لنقلب الصفحة ونقرأ العالم».",
    descriptionEn:
      "The 35th edition of the fair organised by the Abu Dhabi Arabic Language Centre.",
    type: "expo",
    startsAt: day("2026-09-13"),
    endsAt: day("2026-09-18"),
    timezone: "Asia/Dubai",
    online: false,
    venue: "",
    city: "أبوظبي",
    country: "الإمارات",
    lat: null,
    lng: null,
    coordSource: null,
    url: "https://alc.ae/ar/%D8%A7%D9%84%D8%A5%D8%B9%D9%84%D8%A7%D9%85/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/7-%D8%AF%D9%88%D9%84-%D8%AA%D8%B4%D8%A7%D8%B1%D9%83-%D9%84%D9%84%D9%85%D8%B1%D8%A9-%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89-%D9%81%D9%8A-%D9%85%D8%B9%D8%B1%D8%B6-%D8%A3%D8%A8%D9%88%D8%B8%D8%A8%D9%8A-%D8%A7%D9%84%D8%AF%D9%88%D9%84%D9%8A-%D9%84%D9%84%D9%83%D8%AA%D8%A7%D8%A8-2026/",
    sourceUrl: "https://x.com/AbuDhabiALC/status/2095017916253278684",
  },
  {
    id: "mbr-arabic-language-award-ceremony-2026",
    academyId: "mbr-arabic-language-award",
    title: "حفل تكريم الفائزين بالدورة العاشرة من جائزة محمد بن راشد للغة العربية",
    titleEn: "Mohammed bin Rashid Arabic Language Award — 10th edition winners ceremony",
    description:
      "حفل تكريم الفائزين في الدورة العاشرة من الجائزة، بإجمالي جوائز 770 ألف دولار أمريكي.",
    descriptionEn:
      "Ceremony honouring the winners of the award's 10th edition (USD 770,000 in total prizes).",
    type: "meetup",
    startsAt: day("2026-10-28"),
    timezone: "Asia/Dubai",
    online: false,
    venue: "فندق موفنبيك جراند البستان",
    city: "دبي",
    country: "الإمارات",
    lat: 25.2482072,
    lng: 55.3453213,
    coordSource: "https://www.openstreetmap.org/relation/15083653",
    url: "https://x.com/arabicaward/status/2108575989836218562",
    sourceUrl: "https://x.com/arabicaward/status/2108575989836218562",
  },
];
