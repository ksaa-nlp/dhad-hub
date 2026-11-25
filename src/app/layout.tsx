import { Amiri, IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/utils";
import { headers } from "next/headers";

const arabicSans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dhad-sans-arabic",
  display: "swap",
});

const latinSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dhad-sans-latin",
  display: "swap",
});

const serif = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-dhad-serif",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(site()),
  icons: { icon: "/favicon.svg" },
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = (await headers()).get("x-dhad-language") === "en" ? "en" : "ar";
  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${arabicSans.variable} ${latinSans.variable} ${serif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
