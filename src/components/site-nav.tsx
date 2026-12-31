"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";

export type NavItem = { href: string; label: string; description?: string };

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
  const id = useId();
  const isActive = (item: NavItem) =>
    path === item.href || path.startsWith(`${item.href}/`);
  if (variant === "mobile") {
    // Touch screens have no hover, so the description is shown inline.
    return (
      <details className="mobile">
        <summary aria-label={label}>☰</summary>
        <nav aria-label={label}>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item) ? "page" : undefined}
            >
              {item.label}
              {item.description && (
                <span className="nav-desc">{item.description}</span>
              )}
            </Link>
          ))}
        </nav>
      </details>
    );
  }
  return (
    <nav className="desktop" aria-label={label}>
      {items.map((item, i) => {
        const tipId = `${id}-tip-${i}`;
        return (
          <span className="nav-item" key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(item) ? "page" : undefined}
              aria-describedby={item.description ? tipId : undefined}
            >
              {item.label}
            </Link>
            {item.description && (
              <span role="tooltip" id={tipId} className="nav-tip">
                {item.description}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
