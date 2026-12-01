"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

export function NavLinks({
  items,
  label,
  variant,
}: {
  items: NavItem[];
  label: string;
  variant: "desktop" | "mobile";
}) {
  const path = usePathname() || "";
  const links = items.map((item) => {
    const active = path === item.href || path.startsWith(`${item.href}/`);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
      >
        {item.label}
      </Link>
    );
  });
  if (variant === "mobile") {
    return (
      <details className="mobile">
        <summary aria-label={label}>☰</summary>
        <nav aria-label={label}>{links}</nav>
      </details>
    );
  }
  return (
    <nav className="desktop" aria-label={label}>
      {links}
    </nav>
  );
}
