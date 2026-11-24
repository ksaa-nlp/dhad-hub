"use client";
import { dictionary } from "@/i18n";
import { LANGUAGE_COOKIE } from "@/lib/language";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
export function LanguageSwitch({ lang }: { lang: string }) {
  const path = usePathname(),
    other = dictionary(lang).text4;
  const fallback = path.replace(/^\/(ar|en)(?=\/|$)/, "/" + other);
  const [translated, setTranslated] = useState<{
    path: string;
    href: string;
  } | null>(null);
  useEffect(() => {
    const update = () => {
      const link = document.querySelector<HTMLLinkElement>(
        `link[rel="alternate"][hreflang="${other}"]`,
      );
      if (link) {
        const url = new URL(link.href);
        setTranslated({ path, href: url.pathname });
      }
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.head, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [path, other]);
  return (
    <Link
      className="language"
      href={translated?.path === path ? translated.href : fallback}
      onClick={() => {
        document.cookie = `${LANGUAGE_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      {dictionary(lang).text5}
    </Link>
  );
}
