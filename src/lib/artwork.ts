export const artworkCategories: Record<
  string,
  { letter: string; icon: string; motif: string; palette: number }
> = {
  proofreading: {
    letter: "د",
    icon: "M5 12l4 4L19 6",
    motif: "guides",
    palette: 0,
  },
  diacritization: {
    letter: "ش",
    icon: "M8 8l4-3m3 5l4-3M6 16h12M8 20h.01m8 0h.01",
    motif: "harakat",
    palette: 0,
  },
  morphology: {
    letter: "ص",
    icon: "M12 3v7M5 20v-5l7-5 7 5v5M9 3h6M2 20h6m8 0h6",
    motif: "nodes",
    palette: 3,
  },
  ocr: {
    letter: "ح",
    icon: "M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M6 12h12M8 8h8m-8 8h8",
    motif: "scan",
    palette: 1,
  },
  speech: {
    letter: "ك",
    icon: "M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4",
    motif: "waves",
    palette: 2,
  },
  translation: {
    letter: "ت",
    icon: "M3 7h17l-4-4M21 17H4l4 4",
    motif: "arrows",
    palette: 1,
  },
  quran: {
    letter: "ق",
    icon: "M12 6C9 3 5 3 2 5v15c4-2 7-2 10 0 3-2 6-2 10 0V5c-3-2-7-2-10 1v14",
    motif: "guides",
    palette: 3,
  },
  lexicons: {
    letter: "م",
    icon: "M4 3h16v18H4zM8 7h8m-8 5h8m-8 5h5",
    motif: "guides",
    palette: 2,
  },
  data: {
    letter: "ب",
    icon: "M4 4h3v3H4zM11 4h3v3h-3zM18 4h3v3h-3zM4 11h3v3H4zM11 11h3v3h-3zM18 11h3v3h-3zM4 18h3v3H4zM11 18h3v3h-3zM18 18h3v3h-3z",
    motif: "dots",
    palette: 1,
  },
  models: {
    letter: "ن",
    icon: "M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10",
    motif: "nodes",
    palette: 3,
  },
  fonts: {
    letter: "خ",
    icon: "M3 20h18M5 16L12 3l7 13M8 11h8",
    motif: "guides",
    palette: 0,
  },
  education: {
    letter: "ع",
    icon: "M2 8l10-5 10 5-10 5zM6 10v7c4 3 8 3 12 0v-7M22 8v10",
    motif: "nodes",
    palette: 2,
  },
  rtl: {
    letter: "ض",
    icon: "M4 3v18M21 12H8m5-5-5 5 5 5",
    motif: "arrows",
    palette: 3,
  },
};
export function artworkFor(category: string) {
  return artworkCategories[category] || artworkCategories.models;
}
export function modelIdentity(title: string) {
  const repo = title.split("/").pop() || title;
  const families = [
    "CAMeLBERT",
    "AraBERT",
    "AraGPT2",
    "MARBERT",
    "AraT5",
    "OPUS-MT",
    "ALLaM",
    "SILMA",
    "Jais",
  ];
  const family =
    families.find((f) => repo.toLowerCase().includes(f.toLowerCase())) ||
    repo.split(/[-_]/)[0];
  const variant = repo
    .replace(new RegExp(family, "i"), "")
    .replace(/^[-_]+|[-_]+$/g, "")
    .replace(/[-_]+/g, " ");
  return { family, display: [family, variant].filter(Boolean).join(" · ") };
}
