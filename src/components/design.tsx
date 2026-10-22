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
}: {
  title: string;
  subtitle: string;
  image: string;
  letter: string;
}) {
  return (
    <section className="header-band">
      <div>
        <span className="eyebrow">{letter} · DHAD HUB</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <img src={`/illustrations/${image}.webp`} alt="" />
    </section>
  );
}
export function Artwork({
  title,
  category = "◈",
}: {
  title: string;
  category?: string;
}) {
  const n = Array.from(title).reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <div className={`artwork art-${n % 4}`} aria-hidden="true">
      <span>{title.slice(0, 1)}</span>
      <small>{category}</small>
      <i>ض</i>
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
