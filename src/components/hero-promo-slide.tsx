import type { PromoSlide } from "@/lib/hero-slides";

export function HeroPromoSlide({
  slide,
  lang,
}: {
  slide: PromoSlide;
  lang: string;
}) {
  const title = lang === "ar" ? slide.titleAr : slide.titleEn;
  const em = lang === "ar" ? slide.titleEmAr : slide.titleEmEn;
  const highlights = lang === "ar" ? slide.highlightsAr : slide.highlightsEn;
  const preview = slide.previewWebp;
  return (
    <div className="wrap">
      <div className="hero-layout">
        <div>
          <span className="eyebrow">
            <span className="dot" />
            {lang === "ar" ? slide.eyebrowAr : slide.eyebrowEn}
          </span>
          <h1>
            {title}
            {em ? (
              <>
                <br />
                <em>{em}</em>
              </>
            ) : null}
          </h1>
          <p>{lang === "ar" ? slide.bodyAr : slide.bodyEn}</p>
          {highlights.length > 0 && (
            <ul className="hero-promo-highlights">
              {highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          <div className="hero-promo-actions">
            <a
              className="button hero-promo-cta"
              href={slide.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {lang === "ar" ? slide.ctaAr : slide.ctaEn} ↗
            </a>
          </div>
        </div>
        {preview ? (
          <div className="hero-promo-shot">
            <picture>
              {slide.previewAvif ? (
                <source
                  srcSet={`${slide.previewAvif} ${slide.previewWidth || 1915}w`}
                  type="image/avif"
                  sizes="(max-width: 700px) 100vw, 638px"
                />
              ) : null}
              <source
                srcSet={`${preview} ${slide.previewWidth || 1915}w`}
                type="image/webp"
                sizes="(max-width: 700px) 100vw, 638px"
              />
              <img
                className="hero-promo-shot-image"
                src={slide.previewPng || preview}
                alt={
                  lang === "ar"
                    ? slide.previewAltAr || ""
                    : slide.previewAltEn || ""
                }
                width={slide.previewWidth || 1915}
                height={slide.previewHeight || 1533}
                sizes="(max-width: 700px) 100vw, 638px"
                decoding="async"
              />
            </picture>
            <div className="hero-promo-shot-meta">
              <img
                className="hero-promo-badge"
                src={slide.markSrc}
                alt=""
                width={28}
                height={28}
              />
              <span className="hero-promo-credit">
                {lang === "ar" ? slide.creditAr : slide.creditEn}
              </span>
            </div>
          </div>
        ) : (
          <div className="hero-promo-visual">
            <img
              className="hero-promo-mark"
              src={slide.markSrc}
              alt={lang === "ar" ? slide.markAltAr : slide.markAltEn}
              width={96}
              height={96}
            />
            <strong className="hero-promo-name" aria-hidden="true">
              {lang === "ar" ? slide.eyebrowAr : slide.eyebrowEn}
            </strong>
            <span className="hero-promo-credit">
              {lang === "ar" ? slide.creditAr : slide.creditEn}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
