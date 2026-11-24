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
  const previewHost = (() => {
    try {
      return new URL(slide.href).host;
    } catch {
      return "";
    }
  })();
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
            <div className="hero-promo-frame">
              <div className="hero-promo-chrome" aria-hidden="true">
                <span className="hero-promo-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="hero-promo-chrome-url">{previewHost}</span>
                <img
                  className="hero-promo-badge"
                  src={slide.markSrc}
                  alt=""
                  width={32}
                  height={32}
                />
              </div>
              <picture>
                {slide.previewAvif ? (
                  <source srcSet={slide.previewAvif} type="image/avif" />
                ) : null}
                <source srcSet={preview} type="image/webp" />
                <img
                  src={preview}
                  alt={
                    lang === "ar"
                      ? slide.previewAltAr || ""
                      : slide.previewAltEn || ""
                  }
                  width={slide.previewWidth || 898}
                  height={slide.previewHeight || 784}
                />
              </picture>
            </div>
            <span className="hero-promo-credit">
              {lang === "ar" ? slide.creditAr : slide.creditEn}
            </span>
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
