"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function LanguageSwitch({ lang }: { lang: string }) {
  const path = usePathname();
  return (
    <Link
      className="language"
      href={path.replace(/^\/(ar|en)(?=\/|$)/, lang === "ar" ? "/en" : "/ar")}
    >
      {lang === "ar" ? "EN" : "عربي"}
    </Link>
  );
}
