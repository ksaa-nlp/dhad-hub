# CI workflows

The dhad-hub CI now lives in `.github/workflows/ci.yml` (moved here from
`ci/github-workflows/` once the owner approved workflow permission). It runs
`tsc --noEmit`, `vitest run` against a Postgres service (migrated first), and
`next build`, on **self-hosted runners only** (`runs-on: [self-hosted, linux]`),
never on GitHub-hosted runners.

Runner: a dedicated Linux self-hosted runner registered for this repo on hel1,
running as its own user with Docker access (for the Postgres service container),
one job at a time, under a systemd memory limit.

Still to do (needs admin): in branch protection for `main` and `feat/mvp`, mark
the `tsc + vitest (Postgres) + build` check as required, so a failing run
blocks merge.
