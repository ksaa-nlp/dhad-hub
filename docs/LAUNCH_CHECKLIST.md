# قائمة الإطلاق / Launch checklist

- [ ] Run `pnpm typecheck && pnpm test && pnpm build` with DATABASE_URL.
- [ ] On a Docker host, run `docker compose up --build`; verify DB health, migrate exit 0, app and worker.
- [ ] Set AUTH_SECRET, AUTH_URL, NEXT_PUBLIC_SITE_URL and strong database credentials.
- [ ] Set a real SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD; sign in and rotate credentials. Remove generated password from initialization logs after secure storage.
- [ ] Replace every legal banner and `[PLACEHOLDER: company name / CR number / contact email]`; approve privacy, retention, processor list and terms.
- [ ] Confirm public domain, HTTPS, backup/restore, logs and monitoring.
- [ ] Configure HF_TOKEN or OPENAI_BASE_URL / OPENAI_API_KEY / OPENAI_MODEL and test each skill on representative Arabic examples.
- [ ] Review external tool descriptions and licenses at their sources; do not imply official affiliation.
- [ ] Review religious tools before awarding مراجَع. Review means human review, not a guarantee of every generated result.
- [ ] Verify and enable relevant event feeds with robots permission and parseable real start dates. Review imported events before publication. Keep examples visibly marked.
- [ ] If opening invited hosting: configure Coolify token with minimum application creation/read permissions supported by your instance, dedicated project/server, workload isolation, quotas, wildcard domain and HTTPS.
- [ ] Test invite consumption, pending_manual handling, successful first build and live URL updates.
- [ ] Test account recovery procedure with the operator; self-service password reset is not implemented.
- [ ] Audit registration abuse controls, OAuth provisioning and external request isolation before broad public traffic.
- [ ] Review `docs/screenshots/`, check 390px Arabic/English layouts and keyboard navigation in your deployment, and take operator screenshots if needed.
