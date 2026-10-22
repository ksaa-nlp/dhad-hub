// Real logos of the institutions on the map, downloaded once from each
// entity's official website (or Wikimedia Commons) and served locally from
// /public/logos/academies. Never generated or redrawn. Sources are listed in
// public/logos/academies/CREDITS.md. Entities without a verifiable official
// logo are simply absent and keep the default «ع» artwork.
export type AcademyLogo = { src: string; sourceUrl: string };

const logo = (slug: string, sourceUrl: string): AcademyLogo => ({
  src: `/logos/academies/${slug}.webp`,
  sourceUrl,
});

export const academyLogos: Record<string, AcademyLogo> = {
  "king-salman-global-academy": logo("king-salman-global-academy", "https://ksaa.gov.sa/seo/favicon.svg"),
  "ksaa-annual-conference": logo("ksaa-annual-conference", "https://ksaa.gov.sa/seo/favicon.svg"),
  cairo: logo("cairo", "https://www.arabicacademy.gov.eg/storage/settings/logo.png"),
  damascus: logo("damascus", "https://commons.wikimedia.org/wiki/File:Damascus_Arab_Academy_Logo.png"),
  tripoli: logo("tripoli", "https://www.majma.ly/wp-content/uploads/2020/07/شعار-المجمع.png"),
  "uqu-arabic-college": logo("uqu-arabic-college", "https://uqu.edu.sa/assets/images/uquIcons/apple-icon-180x180.png"),
  "iu-arabic-institute": logo("iu-arabic-institute", "https://cdn.iu.edu.sa/NDS-iu/assets/img/iu-icon.svg"),
  "abu-dhabi-arabic-language-centre": logo("abu-dhabi-arabic-language-centre", "https://alc.ae/media/htonj1al/alc-logo-header.png"),
  "sheikh-zayed-book-award": logo("sheikh-zayed-book-award", "https://commons.wikimedia.org/wiki/File:Logo_of_the_Sheikh_Zayed_Book_Award,_established_in_2006.png"),
  "mbr-arabic-language-award": logo("mbr-arabic-language-award", "https://arabicaward.ae/wp-content/uploads/2025/08/arabicaward-logo-1-300x81.png"),
  "international-arabic-language-conference": logo("international-arabic-language-conference", "https://alarabiahconferences.org/wp-content/uploads/2019/02/cropped-شعارات-ملونة-تحديث-01-192x192.png"),
  acrps: logo("acrps", "https://commons.wikimedia.org/wiki/File:لوجو_المركز_العربي_للأبحاث_ودراسة_السياسات.png"),
  "doha-historical-dictionary": logo("doha-historical-dictionary", "https://www.dohadictionary.org/assets/images/logo-v4.svg"),
  sharjah: logo("sharjah", "https://www.alashj.ae/wp-content/uploads/Website-Logo-9.png"),
  haifa: logo("haifa", "https://arabicac.com/_imgs/logo.png"),
  "qcri-arabic-language-technologies": logo("qcri-arabic-language-technologies", "https://www.hbku.edu.qa/sites/default/files/2025-05/qcri%20black%20logo.svg"),
};

export function logoFor(slug: string): AcademyLogo | undefined {
  return academyLogos[slug];
}
