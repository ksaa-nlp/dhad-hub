# النشر على Coolify / Coolify deployment

هذا دليل تشغيل للمشغّل، وليس تنفيذ نشر. / Operator instructions; no deployment is performed by the app build.

1. Create a Coolify project and a Docker Compose resource from this repository. Use the Docker Compose build pack and `docker-compose.yml`.
2. Use Docker Compose 2.24+ and configure variables from `.env.example`. The local `.env` is optional (`required: false`); explicit environment mappings forward platform-injected values to app, migrate and worker. POSTGRES_PASSWORD is mandatory. Set AUTH_SECRET, AUTH_URL, NEXT_PUBLIC_SITE_URL, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD before startup; do not store real values in git.
3. Generate AUTH_SECRET; set AUTH_URL and NEXT_PUBLIC_SITE_URL to `https://dhad.opps.dev` (placeholder until the operator confirms the domain). Set POSTGRES_PASSWORD to a strong URL-safe secret, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and SEED_ON_START=true for initialization.
4. Route the app service's port 3000 through Coolify with HTTPS. The database has no published host port. Provision backups for postgres_data and test restore before launch.
5. Configure optional GitHub OAuth callback as `https://YOUR_DOMAIN/api/auth/callback/github`. The callback requires both AUTH_GITHUB_ID and AUTH_GITHUB_SECRET.
6. For invited hosted applications, set COOLIFY_API_URL to the instance origin, COOLIFY_API_TOKEN, COOLIFY_SERVER_UUID, COOLIFY_PROJECT_UUID, COOLIFY_ENVIRONMENT_NAME and HOSTED_APPS_DOMAIN. The provider posts to Coolify v4 `/api/v1/applications/public` or `/api/v1/applications/dockerimage` and the worker polls `/api/v1/applications/{uuid}`. Requests create an application with instant_deploy=true; verify that your Coolify v4 instance starts it and inspect its first build. Never expose the API token to browsers.
7. Configure wildcard DNS and certificate handling for `*.HOSTED_APPS_DOMAIN` yourself. Platform URL and hosted application domains are separate. Use a separate origin for user workloads; provision isolation and resource limits in Coolify.
8. Generate hosting invite codes in Admin → invites. Without full provider configuration a request is saved as pending_manual. Admin → deployments shows the full repository/image, branch, port and Dockerfile. Deploy manually, then enter its live URL and mark running.
9. The worker fetches approved sources every EVENTS_CRON_EVERY_HOURS (default 6), with robots checks, host delay and conditional requests. Pending events are invisible publicly until approved. Review sources and errors in Admin → sources.
10. Replace legal drafts, configure inference keys, run the launch checklist and verify both languages after the operator deploys.

## Validation limits

Docker is unavailable in the build workspace. YAML structure is parsed automatically; a real `docker compose up --build` and cold migration run must be verified by the operator on a Docker host. No Coolify API calls are part of tests.

## Typed migrations and runtime

Back up the database before migration. The migrate service runs the SQL chain on both fresh and previous MVP databases; the typed backfill preserves existing articles, translations, events, source validators, memberships, invitations, reports and deployment history before dropping records. It exits before app/worker start. Repeat seed is idempotent. Runtime includes tsx, src, drizzle, tsconfig and dependencies and runs as UID 1001. App health uses `/api/health` (DB connectivity), PostgreSQL uses pg_isready, and worker health checks a heartbeat updated after each successful loop. Migrate has no healthcheck because it is a one-shot job.

Routes are native App Router segments; the canonical article URL uses the language-specific slug. Confirm `/ar`, `/en`, `/ar/khalil`, `/ar/jahiz`, `/en/duali/translate`, `/en/docs/api`, and a translated article pair. Unknown paths must return 404. Screenshots live outside git at `/workspace/project-ops/shots-2026-10-22/dhad-hub/` on the authoring host.
