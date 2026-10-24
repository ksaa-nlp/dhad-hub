# CI workflows (staged)

`ci.yml` is the dhad-hub CI: `tsc --noEmit`, `vitest run` against a Postgres
service (migrated first), and `next build`. It runs on **self-hosted runners
only** (`runs-on: [self-hosted, linux]`), never on GitHub-hosted runners.

It lives here, not in `.github/workflows/`, because the token used to push this
branch has no `workflow` permission. Once the owner approves workflow
permission:

1. Move it: `git mv ci/github-workflows/ci.yml .github/workflows/ci.yml`.
2. Make sure a Linux self-hosted runner is registered for this repo (or org)
   and its user can run Docker (needed for the Postgres service container).
3. In branch protection for `main` and `feat/mvp`, mark the
   `tsc + vitest (Postgres) + build` check as required, so a failing run
   blocks merge.
