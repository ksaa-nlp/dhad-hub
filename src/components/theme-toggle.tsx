"use client";

import { useEffect, useState } from "react";

type Theme = "system" | "light" | "dark";

const order: Theme[] = ["system", "light", "dark"];

export function ThemeToggle({ lang }: { lang: string }) {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    const saved = localStorage.getItem("dhad-theme");
    if (saved === "light" || saved === "dark" || saved === "system")
      setTheme(saved);
  }, []);
  const label =
    lang === "ar"
      ? theme === "light"
        ? "فاتح"
        : theme === "dark"
          ? "داكن"
          : "تلقائي"
      : theme === "light"
        ? "Light"
        : theme === "dark"
          ? "Dark"
          : "System";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={lang === "ar" ? "مظهر الصفحة" : "Color theme"}
      onClick={() => {
        const next = order[(order.indexOf(theme) + 1) % order.length];
        setTheme(next);
        if (next === "system") {
          localStorage.removeItem("dhad-theme");
          document.documentElement.removeAttribute("data-theme");
        } else {
          localStorage.setItem("dhad-theme", next);
          document.documentElement.setAttribute("data-theme", next);
        }
      }}
    >
      {label}
    </button>
  );
}
