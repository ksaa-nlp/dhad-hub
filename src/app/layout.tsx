import "./globals.css";
import { headers } from "next/headers";
export const metadata = { icons: { icon: "/favicon.svg" } };
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = (await headers()).get("x-dhad-language") === "en" ? "en" : "ar";
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
