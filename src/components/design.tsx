import { artworkFor, modelIdentity } from "@/lib/artwork";
import Link from "next/link";
export function SectionHeader({
  title,
  subtitle,
  href,
  letter = "ع",
}: {
  title: string;
  subtitle?: string;
  href?: string;
  letter?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="section-letter" aria-hidden="true">
          {letter}
        </span>
        <h2>{title}</h2>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {href && <Link href={href}>←</Link>}
    </div>
  );
}
export function HeaderBand({
  title,
  subtitle,
  image,
  letter,
  lang = "ar",
}: {
  title: string;
  subtitle: string;
  image: string;
  letter: string;
  lang?: string;
}) {
  return (
    <section className="header-band">
      <div>
        {lang === "en" && (
          <span className="eyebrow">{letter} · DHAD HUB</span>
        )}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <img src={`/illustrations/${image}.webp`} alt="" />
    </section>
  );
}
export function Artwork({
  title,
  category = "models",
  owner = "",
  model = false,
}: {
  title: string;
  category?: string;
  owner?: string;
  model?: boolean;
}) {
  const art = artworkFor(category);
  return (
    <div
      className={`artwork art-${art.palette} motif-${art.motif} ${model ? "model-art" : ""}`}
      aria-hidden="true"
    >
      <div className="art-pattern">
        {Array.from({ length: 7 }, (_, n) => (
          <b key={n} />
        ))}
      </div>
      <span className="art-letter">{art.letter}</span>
      {model && (
        <strong className="art-wordmark" dir="ltr" translate="no">
          {modelIdentity(title).family}
        </strong>
      )}
      <small className="art-icon">
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={art.icon} />
        </svg>
      </small>
      {owner && (
        <em
          className={`art-owner${/[\u0600-\u06ff]/.test(owner) ? " art-owner-ar" : ""}`}
          dir="auto"
        >
          {owner}
        </em>
      )}
    </div>
  );
}
export function EmptyState({ text }: { text: string }) {
  return (
    <div className="empty">
      <span className="section-letter">ن</span>
      <p>{text}</p>
    </div>
  );
}
export function Skeleton() {
  return <div className="skeleton" aria-label="Loading" />;
}
export function Card({
  children,
  variant = "compact",
}: {
  children: React.ReactNode;
  variant?: "feature" | "media" | "compact";
}) {
  return <div className={`card card-${variant}`}>{children}</div>;
}
export function Badge({ children }: { children: React.ReactNode }) {
  return <span className="chip badge">{children}</span>;
}
export function Chip({
  children,
  href,
  selected = false,
}: {
  children: React.ReactNode;
  href?: string;
  selected?: boolean;
}) {
  const className = `chip ${selected ? "selected" : ""}`;
  return href ? (
    <Link className={className} href={href}>
      {children}
    </Link>
  ) : (
    <span className={className}>{children}</span>
  );
}
export function FilterChips({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <nav className="chips filter-chips" aria-label={label}>
      {children}
    </nav>
  );
}
export function Bento({ children }: { children: React.ReactNode }) {
  return <div className="bento">{children}</div>;
}
export function Button({
  children,
  href,
  variant = "primary",
}: {
  children: React.ReactNode;
  href: string;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <Link className={`button ${variant}`} href={href}>
      {children}
    </Link>
  );
}
