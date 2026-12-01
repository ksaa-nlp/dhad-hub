import {
  Amiri,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { site } from "@/lib/utils";
import { headers } from "next/headers";

const arabicSans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  variable: "--font-dhad-sans-arabic",
  display: "swap",
});

const display = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-dhad-display",
  display: "swap",
  adjustFontFallback: false,
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dhad-mono",
  display: "swap",
});

const latinSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-dhad-sans-latin",
  display: "swap",
  // local("Arial") fallback has no unicode-range and would paint Arabic
  // glyphs on macOS, iOS, and Windows before IBM Plex Sans Arabic is tried.
  adjustFontFallback: false,
});

export const metadata = {
  metadataBase: new URL(site()),
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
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
      className={`${arabicSans.variable} ${latinSans.variable} ${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script id="dhad-theme" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem("dhad-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  );
}
