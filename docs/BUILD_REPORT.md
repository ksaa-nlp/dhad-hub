# Build verification — 2026-10-22

Implemented with Next.js 16.3.8, React 19.2.8, strict TypeScript, Tailwind 4, Auth.js v5, Drizzle and postgres.js. No commit, push, deployment, DNS change or live Coolify call was performed.

## Commands and results

Database commands used the supplied environment without logging or copying its URL:

```bash
set -a; . /workspace/codex-runs/dhad-hub-secrets/db.env; set +a
pnpm db:migrate
pnpm db:seed
pnpm typecheck && pnpm test && pnpm build
```

- Migrations: PASS; four checked-in migrations, including foreign keys and dedicated event_sources migration.
- Seed: PASS; repeated by integration tests to verify idempotence.
- Typecheck: PASS, zero errors.
- Vitest: PASS, 32/32 tests across 5 files; 4 tests exercise real Postgres.
- Production build: PASS, webpack compilation and Next route generation complete.
- `pnpm exec tsx scripts/smoke.ts`: PASS, 30/30 browser checks against dev server. Credentials login, one-time API keys, invalidated-key rejection, invite creation and manual hosting, organization creation, real external URL checking, admin approval, likes, reports, article/event publishing and manual deployment URL update were exercised. Test users and their records were removed afterward.
- `pnpm start`: PASS; production route, language, sitemap, RSS and screenshot checks passed 9/9. Next emits its standard standalone warning for next start; Docker uses the generated standalone server directly.
- Compose YAML: PASS, parsed with yaml; four services and migration completion dependencies validated.
- `DHAD_SANDBOX_PROXY=1 pnpm aggregate:once`: PASS against real public source. This exception is only for the managed development network's synthetic 198.18.0.1 egress proxy and is ignored in production.

## Seeded content

At final verification: 14 real external directory listings, 14 requested HF model identities with upstream metadata or an explicit unfetched marker, 4 original Arabic articles (441–462 words), 2 English translations, 1 visibly labelled example event, and 19 real imported deadline events held pending review. No imported event was published automatically.

## Sources

See [network probe results](EVENT_SOURCE_VERIFICATION.jsonl). Robots checks use DhadHubBot/1.0.

| Source | Result | Seed state |
|---|---|---|
| https://aideadlin.es/ai-deadlines.ics | HTTP 200, robots allowed, 273 iCal entries parsed | Enabled, untrusted; submission deadlines, not attendance dates |
| https://www.aclweb.org/portal/events | HTTP 200, robots allowed, no Event JSON-LD | Disabled |
| https://www.sigarab.org/ | HTTP 200, robots allowed, no Event JSON-LD | Disabled |
| https://www.python.org/events/python-events/?format=ical | HTTP 200, robots allowed, no iCal events extracted | Disabled |
| https://www.eventbrite.com/d/online/arabic--events/ | HTTP 200, robots allowed, no Event JSON-LD | Disabled |
| https://lu.ma/ai | Fetch failed; robots permission not asserted | Disabled |

## Artifacts and remaining launch gates

Production screenshots are in [screenshots](screenshots/), including Arabic/English desktop and 390px mobile views. Operational instructions are in [DEPLOY_COOLIFY.md](DEPLOY_COOLIFY.md) and [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md).

Docker is unavailable here, so a real image build and `docker compose up` remain unverified. Live inference, GitHub OAuth and Coolify execution require operator credentials; tests use mocks and no deployment was attempted. Legal and contact text deliberately remains prominently marked as draft/placeholders, as requested. These gates must be resolved before public launch; do not interpret successful local tests as legal approval or a completed deployment.
