import { Amiri, Readex_Pro } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/utils";
import { headers } from "next/headers";

const sans = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "500", "600", "700"],
  variable: "--font-dhad-sans",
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
      className={`${sans.variable} ${serif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
