# Pass 6 — illustrated redesign and Souq Okaz atlas — 2026-10-22

V1: Added local licensed illustrations, palette/radius/shadow/spacing/type tokens, Amiri headings and Plex body text, shared card/chip/badge/button/section/empty/skeleton primitives, RTL-aware scroll rails and reduced-motion-aware rise/shimmer effects. Home now has a navy/indigo illustrated hero, real database counts, live four-section bento previews, a large featured tool with a rail, event posters, a map teaser, an inline skill experiment, magazine cards, complementary-body links and a CTA.

V2: Reworked Bayt al-Khalil with an illustrated header, sticky category/kind/dialect/badge chips, sort segments, search/filter controls, editor selections, varied media layouts and category tool rails. Item/model pages use deterministic letter artwork, a cinematic header, source/try actions, overview/specification/related anchors and related-item rails. Preview details work on hover/focus and via the touch disclosure.

V3: Each skill has an independent live try-out using the existing REST endpoint, an Arabic example, editable text, loading/result feedback and a visible unconfigured-provider notice. First and last skills use wider layouts, with the others paired between them. API examples have curl/JavaScript/Python tabs and copy controls. The single-skill route uses the appropriate description and example.

V4: Added five matched cover topics (NLP, diacritization, model selection, RTL, dialects) and completed five English translations. Listing uses a featured magazine arrangement and category filters. Readers include reading time, author/date, a cover hero, 68ch body measure and generous Arabic leading, an RTL-aware progress bar, unique heading anchors, active contents links, mobile collapse, copy-link, translation links and related covers.

V5: Migration 0007 creates typed academies and optional event coordinates/academy relationships. Idempotent seed adds twelve institutions. Six operator-provided coordinate pairs are preserved exactly; the other six remain null/unverified after official/source-page review and two sequential Nominatim name searches. See [ACADEMIES.md](ACADEMIES.md) for every source, coordinate and verification method/date. No city-centre guesses or founded dates were added.

Souq Okaz uses client-only Leaflet with standard OSM tiles, max zoom 19, browser-default referrer policy, no bulk/prefetch and linked attribution on every map. Tiles are rendered in grayscale to honor the no-green visual requirement. Desktop has a scrolling list/map split, list-hover pin highlighting, ornament pins and popups; mobile has Map/List toggles. Filters combine city/type/event date ranges. Near-me sorting uses haversine distance and in-memory browser geolocation; denial, unsupported browsers and timeout preserve the default view. Unverified entries have no pins. Current imported deadlines have no coordinates and remain list-only.

Academy pages provide AR/EN names, place/type, deliberately factual descriptions, official/source links, optional attributed mini-maps, related events, canonical/hreflang metadata, Organization JSON-LD with verified geo and sitemap entries. Unknown slugs return 404.

V6 validation:

- Migrate + seed: PASS twice, with the prescribed external database environment. Subsequent integration runs also exercise idempotent seed and fresh/legacy migrations.
- Typecheck: PASS. Tests: **53/53**, 10/10 files, including the PostgreSQL integration suite.
- Production webpack build: PASS. Local production start: PASS with a random process-only AUTH_SECRET and trusted localhost settings.
- Browser smoke: **68/68** with screenshots, no unexpected page errors. Includes academy filtering, geolocation denial fallback, metadata/404 and sitemap membership, plus existing route/auth/skills/moderation checks.
- AFTER matrix: **40/40 PNGs**, desktop 1440×900 and mobile 390×844, full page, deviceScaleFactor 1, authenticated as demo. All captures verify locale routes, loaded local illustrations, demo session, no horizontal overflow and rendered brand rules. Home/events/academy wait for map tiles; attribution is visible. The operator's `before/` folder was not written.
- Visual review covered Arabic/English home, directory, skills, reader, item, submission/deployment and academy layouts, including both map views and multiple mobile captures. Iterations addressed category hierarchy, wide/compact card variety, reduced-motion capture stability, lazy cover loading, localized home previews and skill layout gaps.
- Assets are served from `public/illustrations`; the supplied licence is preserved there and at root `LICENSE-ASSETS.md`.

Limitations: six academy locations remain unverified; provider keys are absent, so skills explicitly show not configured; imported entries describe submission deadlines rather than attendance dates. OSM tiles need network access. The production SSRF check rejects the workspace's reserved synthetic DNS proxy, so a positive live external-URL submission cannot be exercised here; smoke uses a labelled temporary fixture for downstream moderation and removes it in `finally`. No deployment provider is called. The demo hosting request is a labelled pending-manual request for the real Mishkal repository, not a live hosted service.

No agent commit/push/gh, deployment, DNS, Coolify or Fly.io operations. Server is stopped and `.next`/`tsconfig.tsbuildinfo` removed after verification; node_modules is retained.

AFTER paths (also in external `after/manifest.json`):

- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/home-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/home-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/home-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/home-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/hub-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/hub-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/hub-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/hub-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/item-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/item-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/item-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/item-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/model-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/model-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/model-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/model-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/submit-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/submit-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/submit-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/submit-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/deploy-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/deploy-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/deploy-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/deploy-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/events-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/events-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/events-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/events-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/skills-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/skills-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/skills-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/skills-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/article-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/article-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/article-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/article-en-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/academy-ar-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/academy-ar-mobile.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/academy-en-desktop.png`
- `/workspace/project-ops/shots-2026-10-22/dhad-hub/after/academy-en-mobile.png`

---

# Pass 5 — Souq Okaz — 2026-10-22

Renamed the events section to سوق عكاظ / Souq Okaz throughout navigation, headings, home sections, footer, admin labels and localized metadata. Preserved both event subtitles and the other three section names. Moved list/detail App Router pages to `/[lang]/okaz` and `/[lang]/okaz/[id]`; updated canonical/hreflang/OG URLs, sitemap and all internal links. Both previous event route trees redirect directly with HTTP 308, preserving detail paths and queries.

Regression checks reject retired event branding throughout source/public assets and rendered HTML. Redirect checks cover both languages, roots and detail paths. Screenshot filenames remain unchanged.

Verification:

- Migration and seed: PASS with the prescribed DB environment.
- Typecheck: PASS. Tests: **44/44**, 8/8 files.
- Production webpack build and start: PASS.
- Production browser smoke: **61/61**, including 20 HTTP 308 checks for legacy roots/detail paths in both languages with query preservation.
- Screenshots: **36/36** overwritten at the original external paths; manifest refreshed. All captures passed rendered branding, demo-session and horizontal overflow checks.
- Visually inspected home Arabic desktop, events Arabic mobile and events English desktop: correct names/subtitles, readable layouts, no visible overflow.
- Initial browser attempt stopped at authentication because the DB-only environment lacks an Auth.js secret. A complete rerun passed with a random process-only secret and trusted localhost; no credential printed or persisted.
- Existing production SSRF check passed; reserved workspace proxy blocks positive external submission, so smoke uses its labelled temporary fixture for downstream moderation and cleans fixtures afterward.
- Server stopped; `.next` and `tsconfig.tsbuildinfo` removed. Required grep matches only redirect configuration/tests and the retired-brand regression.
- No commits, pushes, gh, deployments, hosting-provider or DNS operations.


---

# Pass 4 — rebrand and finish — 2026-10-22

R1: Renamed the four sections in both languages, headings/subtitles, navigation, SEO titles/descriptions, canonicals/hreflang, sitemap, article JSON-LD URLs, RSS and admin section labels. Public routes are khalil, okaz, duali and muqaffa; legacy trees redirect permanently with paths and queries preserved. REST `/api/v1/skills/*` is unchanged. The general tagline is localized across hero, site metadata and footer.

R2: Authored UI and seeded display text use Open model / Original source. Model pages render our own bilingual summary and real source metadata, with an external source link; third-party READMEs are stored without rewriting and are not rendered inline for models. Updated the existing seeded model-selection article (including existing databases) and added an English translation about open model repositories.

R3: Replaced the green palette, including neutrals, status colors, focus rings and SVGs. Navy/indigo bands, violet primary, blue focus/secondary and coral hover use cool neutrals. Text contrast checks: white on violet 5.14:1; navy on coral 6.62:1; muted text on cool pale background 6.15:1; pale hero text on indigo 7.75:1. Blue focus decoration exceeds 3:1; small text links use violet. Automated tests reject green-like hex values and green/emerald/teal/lime utility classes.

R4: Replaced star ornaments with Arabic letters, added only the Arabic regular subset of Amiri, and updated favicon and OG artwork. Fixed hero floating-label contrast after visual review.

R5: Kept the original verified AI Deadlines source trusted and ran aggregation. It currently contains 19 relevant historical entries and zero upcoming entries. Verified and added the public maintained AI Deadlines fork at https://llv22.github.io/ai-deadlines/ai-deadlines.ics (HTTP 200, robots allowed). **Two upcoming source-reported deadlines** are publicly visible: ACL 2027 (1 February 2027) and EMNLP 2027 (1 May 2027), plus the separate labelled example. Each import links its source and carries the localized auto-imported badge. These are submission deadlines, not conference attendance dates. No dates or events were invented. Unknown attendance/location is not asserted as in person. The documented local-only DHAD_SANDBOX_PROXY option was used for worker verification; production SSRF protection remains enabled.

R6: All screenshots use the neutral seeded demo account. Mishkal's pending_manual request is owned by demo and was created through the invitation UI using https://github.com/linuxscout/mishkal. No hosting provider was called. Smoke fixtures are deleted in finally; final database audit found zero public smoke items.

R7 verification:

- `pnpm db:migrate`: PASS twice; `pnpm db:seed`: PASS repeatedly, including twice after migrations and after the targeted article update.
- `pnpm typecheck && pnpm test`: PASS, **43/43**, 8 test files, no skipped test files. Includes PostgreSQL integration and fresh/legacy migration tests.
- `pnpm build`: PASS (Next.js 16.3.8, webpack), followed by production start.
- `pnpm exec tsx scripts/smoke.ts --screenshots`: **49/49**, including 8 live legacy redirect checks, authentication, invite deployment, moderation, likes/reporting, CMS, key revocation and unconfigured-provider behavior.
- **36/36 screenshots overwritten**, original names retained, manifest refreshed in `/workspace/project-ops/shots-2026-10-22/dhad-hub/manifest.json`. All 36 rendered HTML documents passed the source-brand scan outside URLs, demo-session check and desktop/mobile overflow check.
- Visually inspected final home ar/en desktop, home ar mobile, hub en mobile, item ar desktop, model en desktop, deploy ar desktop, events ar mobile and en desktop, skills en desktop, and article ar mobile. New names visible; no green, source-brand copy or overflow observed.
- UI grep over `src/i18n`, `src/components`, `public` and `src/app/globals.css`: zero matches for green/emerald/teal/lime and source-brand names/abbreviation. Seed display regression strips URL literals and the technical seed log; zero brand matches. Hex-value and star-ornament scans pass in `tests/rebrand.test.ts`.
- Server stopped after verification; `.next` and `tsconfig.tsbuildinfo` removed.

Remaining limits: skill inference requires a configured provider key; hosting remains manual; the original event feed is stale and the maintained fork's deadlines should be checked against official calls before submission. The workspace's reserved egress proxy correctly blocks positive external-URL submission in production, so smoke uses an explicitly labelled temporary fixture for downstream moderation and deletes it. Docker cold-start validation still requires a Docker host. No deployment, DNS change or hosting-provider request was performed.

---

# Hardening pass 2 — 2026-10-22

Phase 1: Typed Drizzle tables replace records and JSONB event_sources; SQL backfill preserves rows and relationships. Added common filter indexes, typed worker/seed/actions/admin queries, SQL filtering/pagination, hashed invitations with expiry and separate deployment history. Typecheck PASS; tests 35/35, including fresh and legacy database migration fixtures.

Phase 2: Real App Router segments replace the optional catch-all. Shared page components preserve workflows; every route exports canonical/hreflang/Open Graph metadata. Unknown routes/skills return 404. Translation metadata points to the paired language slug. Typecheck PASS; tests 36/36.

Phase 3: Optional .env in Compose, explicit variable forwarding, app/DB/worker healthchecks, non-root runtime retaining tsx + sources + migrations; bilingual README and ops/checklist updates. Prettier is a dev dependency with format/check scripts. PNGs removed from git; screenshots go to `/workspace/project-ops/shots-2026-10-22/dhad-hub/`.

Phase 4: Production verification passed. Visual review led to corrected RTL/LTR Markdown direction, technical input direction, compact model sidebars, and article language switching. Re-shot the entire matrix, warming Chromium offscreen paint so full-page code blocks render correctly.

## Exact verification results

Database commands sourced `/workspace/codex-runs/dhad-hub-secrets/db.env` without copying or printing its contents.

| Command/check | Result |
| --- | --- |
| `pnpm db:migrate && pnpm db:seed` (twice consecutively) | PASS, idempotent |
| `pnpm typecheck` | PASS, zero errors in every phase |
| `pnpm test` | PASS, final 36/36 across 6 files (Phase 1: 35/35; Phases 2–4: 36/36) |
| `pnpm build` | PASS, compilation, types, route generation and tracing |
| `pnpm exec next start -p 3210` | PASS, production server served browser checks |
| `pnpm exec tsx scripts/smoke.ts --screenshots` | PASS, 39/39, no unexpected browser errors |
| `pnpm format:check` | PASS, src/tests/scripts |
| `pnpm ops:validate` | PASS, 4 services, optional .env, environment mapping, migration gates and healthchecks |
| PNG matrix and dimensions | PASS, 36/36 unique PNGs; desktop 1440×900, mobile 390×844, deviceScaleFactor 1, full-page |

Fresh and legacy database migration fixtures passed; the latter preserves article translation links, membership roles, source validators, invitations, events and deployment history. Database tests repeat seed as well.

Browser smoke covers route 404s, health/sitemap/RSS, translated article switching, mobile overflow, login, keys/revocation, invite consumption/pending_manual, organizations, moderation, likes/reports, article/event publishing and manual deployment live-URL updates. Temporary accounts and workflow fixtures were deleted. All screenshot pages passed horizontal overflow checks.

Production correctly rejects GitHub's reserved synthetic DNS address (198.18.0.1) in this workspace. Smoke verifies rejection and no persisted submission, then uses an explicitly labelled temporary fixture for downstream moderation. A positive live-network external submission could not be verified in production here; no SSRF bypass was introduced. Verify that path on the deployment host.

Next emits its standalone-output warning for next start; production checks still pass. Docker uses standalone server.js directly. The production server was stopped and .next plus tsconfig.tsbuildinfo removed after verification.

## External screenshots

These are external artifacts, never repository assets. Subjects include real seeded CAMeL Tools, a CAMeLBERT Hugging Face model, article:0 and its English translation, a logged-in temporary test user, and a pending_manual deployment created via the invite UI. That deployment is a local test request, not an actual hosted app. Skills shows the explicit provider-not-configured message; the event example remains visibly labelled.

Visually reviewed home-ar-mobile, item-en-mobile, submit-ar-mobile, model-ar-desktop, model-en-mobile, article-ar-mobile, article-en-mobile, deploy-en-mobile, events-ar-desktop and skills-en-desktop, including re-shots after fixes. No broken text or horizontal overflow observed in those views.


No commits, pushes, gh operations, deployment, Coolify calls, DNS changes or browser downloads were performed. Live inference, OAuth, Coolify execution and a Docker cold start require operator validation; Docker is unavailable here. Legal/contact text remains a visible draft and account recovery remains manual. Source verification evidence remains in EVENT_SOURCE_VERIFICATION.jsonl. Seed includes real external tools/HF identities, original articles with translations, and one explicitly labelled UI example event; imported real deadlines remain subject to review.

- [home-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/home-ar-desktop.png)
- [hub-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/hub-ar-desktop.png)
- [item-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/item-ar-desktop.png)
- [model-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/model-ar-desktop.png)
- [submit-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/submit-ar-desktop.png)
- [deploy-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/deploy-ar-desktop.png)
- [events-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/events-ar-desktop.png)
- [skills-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/skills-ar-desktop.png)
- [article-ar-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/article-ar-desktop.png)
- [home-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/home-ar-mobile.png)
- [hub-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/hub-ar-mobile.png)
- [item-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/item-ar-mobile.png)
- [model-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/model-ar-mobile.png)
- [submit-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/submit-ar-mobile.png)
- [deploy-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/deploy-ar-mobile.png)
- [events-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/events-ar-mobile.png)
- [skills-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/skills-ar-mobile.png)
- [article-ar-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/article-ar-mobile.png)
- [home-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/home-en-desktop.png)
- [hub-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/hub-en-desktop.png)
- [item-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/item-en-desktop.png)
- [model-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/model-en-desktop.png)
- [submit-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/submit-en-desktop.png)
- [deploy-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/deploy-en-desktop.png)
- [events-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/events-en-desktop.png)
- [skills-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/skills-en-desktop.png)
- [article-en-desktop.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/article-en-desktop.png)
- [home-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/home-en-mobile.png)
- [hub-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/hub-en-mobile.png)
- [item-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/item-en-mobile.png)
- [model-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/model-en-mobile.png)
- [submit-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/submit-en-mobile.png)
- [deploy-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/deploy-en-mobile.png)
- [events-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/events-en-mobile.png)
- [skills-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/skills-en-mobile.png)
- [article-en-mobile.png](/workspace/project-ops/shots-2026-10-22/dhad-hub/article-en-mobile.png)
