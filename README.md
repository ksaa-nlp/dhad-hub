# خدمات لغة الضاد — Dhad Hub

منصة عربية أولًا لاكتشاف الأدوات والنماذج، مع دليل روابط ومراجعة بشرية واستضافة بالدعوة ومهارات لغوية ومقالات. مستقلة ومكمّلة للمبادرات الرسمية، من دون ادعاء انتماء.

## المعمارية

```text
المتصفح → Next.js 16 / Auth.js → Drizzle → PostgreSQL 17
                  ├→ SkillProvider → HF Inference / OpenAI-compatible
                  └→ DeployProvider → Manual / Coolify v4
worker → robots + RSS / iCal / JSON-LD → pending events → admin
worker → deployment status polling
```

## تشغيل محلي

يتطلب Node 20.19+ وpnpm وPostgres 16/17. لا تستخدم بيانات حقيقية في git.

```bash
pnpm install --frozen-lockfile
cp .env.example .env
# عدّل DATABASE_URL وAUTH_SECRET وبيانات المسؤول
set -a; . ./.env; set +a
pnpm db:migrate
pnpm db:seed
pnpm dev
# http://localhost:3210/ar
```

`pnpm worker` يشغّل التجميع الدوري وفحص النشرات، و`pnpm aggregate:once` دورة واحدة. البذور قابلة للتكرار، وتجلب بيانات HF من API الحقيقي مع مهلة. عند فشل الجلب تُحفظ هوية النموذج فقط مع علامة عدم جلب البيانات، دون إحصاءات مختلقة. كلمة مرور المسؤول تُولّد وتُطبع مرة عند عدم ضبطها. اختر بريدًا حقيقيًا قبل البذر. المقالات أصلية، والأحداث لا تُختلق.

```bash
cp .env.example .env
# اضبط الأسرار والمتغيرات
# يتطلب Docker على جهاز التشغيل
docker compose up --build
```

الحاوية تعمل بمستخدم غير root. تنفذ migrate الترحيلات ثم البذور عند SEED_ON_START=true، وينتظر التطبيق والعامل نجاحها. بناء Next لا يحتاج إلى اتصال قاعدة بيانات أو تنزيل خط Google؛ الخط محلي من fontsource.

## المتغيرات

| المفاتيح                                                                           | الغرض                                                                            |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| DATABASE_URL                                                                       | اتصال Postgres محليًا؛ Compose يبنيه من POSTGRES_*                               |
| POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB                                      | قاعدة Compose؛ كلمة المرور إلزامية وتكون URL-safe                                |
| AUTH_SECRET, AUTH_URL, AUTH_TRUST_HOST                                             | توقيع الجلسة وعنوان المصادقة والثقة بالوكيل                                      |
| NEXT_PUBLIC_SITE_URL, PORT                                                         | العنوان العام والمنفذ                                                            |
| AUTH_GITHUB_ID, AUTH_GITHUB_SECRET                                                 | OAuth اختياري عند ضبط الاثنين                                                    |
| ADMIN_EMAILS, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD                                | بريد المسؤول وحساب البذر                                                         |
| SEED_ON_START                                                                      | بذر بعد الترحيل في Compose                                                       |
| COOLIFY_API_URL, COOLIFY_API_TOKEN                                                 | عنوان Coolify ورمز خادمي                                                         |
| COOLIFY_SERVER_UUID, COOLIFY_PROJECT_UUID, COOLIFY_ENVIRONMENT_NAME                | موضع التطبيق المستضاف                                                            |
| HOSTED_APPS_DOMAIN                                                                 | نطاق فرعي لتطبيقات المجتمع                                                       |
| SKILLS_PROVIDER                                                                    | hf أو openai                                                                     |
| HF_TOKEN, HF_MODEL_SUMMARIZE, HF_MODEL_TRANSLATE, HF_MODEL_NER, HF_MODEL_SENTIMENT | مزود HF والنماذج الاختيارية                                                      |
| OPENAI_BASE_URL, OPENAI_API_KEY, OPENAI_MODEL                                      | مزود متوافق مع OpenAI                                                            |
| RATE_LIMIT_PER_MINUTE                                                              | حد نافذة دقيقة في DB؛ الافتراضي 30                                               |
| DHAD_SANDBOX_PROXY                                                                 | استثناء تطوير فقط لوكيل بيئة البناء 198.18.0.1؛ معطّل افتراضيًا ومهمل في الإنتاج |
| EVENTS_CRON_EVERY_HOURS                                                            | فترة العامل؛ الافتراضي 6 ساعات                                                   |

## التجميع والتوسعة

المصادر محفوظة في جدول event_sources ذي أعمدة محددة في Postgres وتدار من لوحة المصادر. أضف رابطًا عامًا وصيغة rss أو ical أو jsonld، وتحقق من robots.txt ووجود تاريخ بدء فعلي، ثم فعّل المصدر. لا يُستخدم تاريخ نشر الخبر كتاريخ فعالية. يتحقق العامل من robots باسم DhadHubBot/1.0، ويترك ثانيتين بين طلبات المضيف، ويستخدم المهلة وETag وLast-Modified، بحد 20 مصدرًا و100 حدث للمصدر في الدورة. الصفحات المحوّلة لا تُتبع. تُزال التكرارات بعنوان/تاريخ/مدينة وبالرابط. الكلمات الدالة تصفي العربية والذكاء الاصطناعي ومعالجة اللغة. المصادر غير الموثوقة تبدأ pending، والموثوقة تنشر تلقائيًا ويمكن إخفاؤها. راجع `docs/EVENT_SOURCE_VERIFICATION.jsonl`.

لإضافة مهارة: أضف الاسم في `src/lib/skills.ts`، وتعليمة المزود وموديل HF، وخيار الواجهة، واختبارًا لمخرجات المزود الوهمية. لا تُخزّن مفاتيح المستخدمين الخام؛ تحفظ SHA256 وتُستخدم في Authorization: Bearer dhad_....

لإضافة مزود نشر: طبّق DeployProvider في `src/lib/deploy/provider.ts` ووسّع الاختيار مع اختبار fetch وهمي. عند غياب إعداد Coolify يعمل ManualProvider ويعرض pending_manual في الإدارة. لا ينفذ البناء أو الاختبارات أي نشر.

اقرأ [دليل Coolify](docs/DEPLOY_COOLIFY.md) و[قائمة الإطلاق](docs/LAUNCH_CHECKLIST.md) قبل التشغيل العام. النطاق المقترح `dhad.opps.dev` مؤقت حتى تأكيد المشغّل؛ نطاق التطبيقات `*.HOSTED_APPS_DOMAIN` يحتاج إعدادًا منفصلًا. الصفحات القانونية مسودات متعمدة.

# English

Dhad Hub is an Arabic-first directory, model hub, invitation-only hosting request system, event review board, NLP playground and article publication app. It complements existing institutions and does not claim affiliation.

Use Node 20.19+, pnpm and PostgreSQL 16/17. Copy `.env.example` to `.env`, set DATABASE_URL, AUTH_SECRET and seed admin credentials, export the environment, then run `pnpm db:migrate`, `pnpm db:seed`, and `pnpm dev`. Local development binds to 0.0.0.0:3210. `pnpm start` uses PORT or defaults to 3210. Docker uses port 3000.

The architecture and variable table above cover every key in `.env.example`. Auth.js uses credentials with bcrypt; optional GitHub is enabled only when both keys exist. Roles and disabled accounts are checked against Postgres. External submissions require a license and URL check, then human review. Hosted submissions consume an unused invite; missing Coolify configuration creates a manual request. HF submissions retrieve upstream metadata. Markdown is sanitized before rendering.

Skills use HF Inference or an OpenAI-compatible endpoint and return an explicit 503 when unconfigured. Create per-user API keys in settings; the database stores hashes. API docs include curl, JavaScript and Python examples at `/en/docs/api`. Rate limiting is an atomic database-backed fixed window.

The worker checks robots, uses per-host delay, timeouts, conditional HTTP requests and bounded source/event counts. RSS must provide an event start field; iCal and schema.org Event JSON-LD are also supported. Dedupe uses normalized title/date/city and source URL. Add verified sources through Admin → sources; untrusted events require approval. The verification artifact records actual public network probes, including sources that were reachable but yielded no structured events. Disabled candidates must not be treated as working feeds.

Add a skill through the SkillProvider interface, UI selector and mocked tests. Add hosting backends through DeployProvider, keeping real deployment calls out of tests. See [Coolify deployment](docs/DEPLOY_COOLIFY.md) for the Docker Compose build pack, domains and provider setup, and [launch checklist](docs/LAUNCH_CHECKLIST.md) for keys, legal approval, admin account, token permissions and operational checks.

## Verification

```bash
pnpm typecheck
pnpm test
pnpm build
```

Postgres integration tests run migrations, repeat the seed, query hub search, check hashed-key authentication and exercise concurrent rate limiting. Without DATABASE_URL those tests skip explicitly. Unit tests mock inference and Coolify. Docker is not installed in the authoring environment; only Compose YAML validation can run here. Verified desktop and 390px screenshots are saved in `/workspace/project-ops/shots-2026-10-22/dhad-hub/`; deployment review and a real Docker cold start remain necessary.

The managed authoring environment uses a synthetic egress proxy at 198.18.0.1. Only for local checks here, export `DHAD_SANDBOX_PROXY=1`; the exception is ignored when NODE_ENV=production. Normal hosts should leave it disabled. Source verification can be repeated with `pnpm exec tsx scripts/verify-sources.ts`. Browser checks use `pnpm exec tsx scripts/smoke.ts` against a running local server and the already installed Chromium build 1248; no browser download occurs.

Seed creates an administrator only if that email is absent; it does not reset existing passwords. Configure a real seed email before launch and disable any earlier example administrator when reusing a development database.

## التقوية — المخطط والمسارات / Hardening — schema and routes

استُبدل جدول records بجداول Drizzle محددة: organizations وorganization_members (مع الدور)، events، event_sources، articles، deployments وdeployment_history، reports وinvite_codes. يتضمن users الاسم والنبذة والصورة. يرحّل SQL القديم داخل المعاملة، ثم يحذف records وJSONB من المصادر. تحافظ البذور المتكررة على تعديلات المشرف. البحث والمرشحات والصفحات تُنفذ في SQL، مع فهارس للحالة والتاريخ والملكية واللغة؛ تبقى metadata للنماذج ووسوم العناصر JSONB لأنها بيانات مزود متغيرة.

The typed migration supports both an empty database and the previous MVP database. Back up before running `pnpm db:migrate`; it copies legacy rows and relationships before removing the old table. Integration tests create temporary databases to verify both paths (the test role needs CREATEDB). Translation pairs use a self foreign key and `(language, slug)` is unique. Invite codes are hashed, consumed atomically, and checked for expiry/revocation. Deployment transitions use a separate history table.

Real App Router pages now cover `/[lang]`, `khalil`, `khalil/[owner]/[slug]`, `submit`, `deployments/[id]`, `u/[username]`, `org/[slug]`, `settings`, `okaz`, `okaz/[id]`, `duali`, `duali/[skill]`, `docs/api`, `muqaffa`, `muqaffa/[slug]`, `admin` and its dashboard/users/items/reports/deployments/invites/events/sources/articles subsections, `login`, `register`, `about`, `privacy`, `terms`, and `contact`. Each page exports metadata with canonical, language alternates, and Open Graph; unknown paths and missing records return 404. Article alternates point to actual translation slugs.

Compose requires Docker Compose 2.24+ for optional `env_file: [{path: .env, required: false}]`. Coolify may provide variables directly without an on-disk `.env`; runtime environment mappings forward every supported application variable. POSTGRES_PASSWORD is still required. All variables are listed above and in `.env.example`. Docker runtime includes tsx, locked dependencies, src, drizzle and tsconfig for migrate/seed/worker, runs as UID 1001, and checks app/database/worker health. `/api/health` probes PostgreSQL; worker heartbeat tolerates up to 15 minutes for bounded aggregation runs.

Use `pnpm format` / `pnpm format:check` and `pnpm ops:validate`. Run browser checks against production with `pnpm exec tsx scripts/smoke.ts --screenshots`; this creates temporary, explicitly local test fixtures and removes them afterward. It never invokes a configured live deployment provider: run with Coolify variables unset. Screenshots are external artifacts, never repo assets; see the build report for the full matrix. The browser runs at deviceScaleFactor 1, desktop 1440×900 and mobile 390×844, full page.

Production browser checks in the authoring network verify rejection of the reserved synthetic egress address. Because this prevents a positive live external-URL submission here, smoke uses a labelled temporary fixture to finish moderation checks and removes it afterward. Production SSRF protections remain active; test the positive external-submit path on the deployment host. Pass 4 verification is recorded in the build report. See `docs/BUILD_REPORT.md` for evidence and limits.

## أسماء الأقسام / Section names

المنصة العربية لتقنيات اللغة — The Arabic platform for language technology.

- بيت الخليل / Bayt al-Khalil: Arabic services, tools & models (`/[lang]/khalil`).
- سوق عكاظ / Souq Okaz: Language-tech events, conferences & meetups (`/[lang]/okaz`).
- بيت أبي الأسود الدؤلي / Bayt Abi al-Aswad al-Du'ali: No-code Arabic language skills & API (`/[lang]/duali`). REST endpoints remain `/api/v1/skills/*`.
- دار ابن المقفع / Dar Ibn al-Muqaffa: Free articles & translations on Arabic language tech (`/[lang]/muqaffa`), RSS at `rss.xml`.

Legacy section URLs permanently redirect (308), preserving nested paths and query strings. Model pages show authored bilingual summaries, real metadata, and an Original source link; upstream READMEs are retained as source data but are not rendered inline for models.

The original AI Deadlines feed currently contains historical entries only. The verified public maintained fork at `https://llv22.github.io/ai-deadlines/ai-deadlines.ics` supplies two upcoming relevant submission deadlines (ACL 2027, EMNLP 2027). They are source-reported deadlines, not conference attendance dates; confirm official calls before submitting. Both feeds retain robots checks and relevance filtering. The labelled example is separate.

Seed includes a neutral `demo` account with a generated, undisclosed password; smoke sets a temporary random password in the database and creates its Mishkal pending manual deployment through the invite UI. Temporary smoke records are removed in `finally`. No default demo credential is published.

## Pass 6: illustrated product and academy atlas

The home page uses local licensed illustrations, a four-section bento, featured tool artwork, horizontal rails, an inline skill demo, a magazine section and an OSM map teaser. Bayt al-Khalil has editorial picks, deterministic artwork, hover/focus/touch previews, category rails and cinematic item/model pages. Skills provide separate inline try-outs, prefilled Arabic examples, loading/result states and copyable curl/JavaScript/Python examples. Without a provider key, cards explain that execution is not configured; no generated result is fabricated.

Dar Ibn al-Muqaffa includes five original topic guides with English translations and matched local covers: Arabic NLP, diacritization, choosing a model, RTL and dialects. The reader has reading time, anchored contents, active sections, progress, copy-link and real translation links.

Souq Okaz combines upcoming source events with twelve language institutions in a Leaflet map/list explorer. Its typed `academies` table is added by migration 0007, and events gain optional coordinates and an academy relationship. `db:seed` upserts institutions and local article covers. Six supplied locations are verified; six remain null and carry an explicit badge. Evidence and verification attempts are in [docs/ACADEMIES.md](docs/ACADEMIES.md). Academy pages live at `/[lang]/okaz/academies/[slug]`, with metadata, language alternates, Organization JSON-LD, optional maps, related events and sitemap entries.

Leaflet loads only in the browser. Maps request standard OpenStreetMap tiles at a maximum zoom of 19, retain the default referrer policy and show linked attribution. There is no bulk download/prefetch. Tiles are displayed in grayscale so the map stays quiet beside the pine brand palette. Near-me position is kept in browser memory, never sent to the application server, and used for haversine sorting and map movement. Denial/unsupported/timeout preserve the default view.

Fonts are served through next/font/google (IBM Plex Sans Arabic and IBM Plex Sans for all UI and headings). Motion honors reduced-motion preferences. Illustrations are in `public/illustrations`, with their project licence in [LICENSE-ASSETS.md](public/illustrations/LICENSE-ASSETS.md). No third-party images are hotlinked for these visuals. AFTER captures use the same nine existing page names plus `academy`, two languages and two viewport sizes; the full list is recorded in the build report and external `after/manifest.json`.
