"use client";

import { useEffect, useState } from "react";

type Theme = "system" | "light" | "dark";

const order: Theme[] = ["system", "light", "dark"];

function Icon({ theme }: { theme: Theme }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (theme === "light") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19" />
      </svg>
    );
  }
  if (theme === "dark") {
    return (
      <svg {...common}>
        <path d="M20 14.5A7.5 7.5 0 0 1 9.5 4 7.2 7.2 0 1 0 20 14.5z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}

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
        ? "الوضع الفاتح، اضغط للتبديل"
        : theme === "dark"
          ? "الوضع الداكن، اضغط للتبديل"
          : "الوضع التلقائي، اضغط للتبديل"
      : theme === "light"
        ? "Light mode, press to switch"
        : theme === "dark"
          ? "Dark mode, press to switch"
          : "System mode, press to switch";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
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
      <Icon theme={theme} />
    </button>
  );
}
