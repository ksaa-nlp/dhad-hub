# النشر على Coolify / Coolify deployment

هذا دليل تشغيل للمشغّل، وليس تنفيذ نشر. / Operator instructions; no deployment is performed by the app build.

1. Create a Coolify project and a Docker Compose resource from this repository. Use the Docker Compose build pack and `docker-compose.yml`.
2. Configure every required variable from `.env.example`. Compose expects an `.env` file through `env_file`; in Coolify, configure a persistent environment file at the resource root or remove `env_file` and supply equivalent explicit service environment values through the platform. Never add real values to git.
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
