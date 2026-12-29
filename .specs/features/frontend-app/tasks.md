# Frontend App Tasks

**Approved**: 2026-12-29 - user: "Aprovo as fatias"

**Slice gate**: each check in `## Checks` that covers the slice's IDs, run alone at the repository root, plus `docker compose run --rm web npm test` and `docker compose run --rm web npm run test:e2e` once their slice has added them
**Run jest**: `docker compose run --rm web npx jest --verbose 2>&1`
**Run e2e**: `docker compose run --rm web npx playwright test --reporter=list`
**Build**: `docker compose build; docker compose run --rm web npm run build; docker compose run --rm web npm run typecheck; docker compose run --rm web npm run lint; docker compose run --rm web npm test; docker compose run --rm web npm run test:e2e`

## Slices

- [x] **S1** Next.js app served from Docker Compose - WEB-01, WEB-02, WEB-03, WEB-08, WEB-09, WEB-13
  Where: create-next-app 16.5.3 output at the root (TypeScript, ESLint, Tailwind, App Router, no `src/`, `@/*`, npm), `Dockerfile.dev` (`FROM mcr.microsoft.com/playwright:v1.66.1-noble`), `compose.yaml` (service `web`, port 4000, repository bind-mounted, `node_modules` in a named volume), `.dockerignore`, `.gitignore` gains `.specs/STATE.md`
- [x] **S2** Lint, typecheck and build in the container - WEB-07, WEB-14
  Where: `package.json` script `typecheck` (`next typegen && tsc --noEmit`)
- [x] **S3** Jest with Testing Library - WEB-05
  Where: `jest.config.ts` (`next/jest`, `testEnvironment: jsdom`, `e2e/` ignored), `jest.setup.ts` (`@testing-library/jest-dom`), `__tests__/page.test.tsx`, script `test`
- [x] **S4** Playwright end to end, with the Tailwind check - WEB-04, WEB-06, WEB-15
  Where: `playwright.config.ts` (Chromium project only, `webServer` starting the app on port 4000), `e2e/home.spec.ts`, script `test:e2e`, `test-results/` and `playwright-report/` ignored
- [x] **S5** CI workflow and CLAUDE.md - WEB-10, WEB-11, WEB-12
  Where: `.github/workflows/ci.yml`, `CLAUDE.md`

## Checks

Each check is one command run alone at the repository root, judged by its exit code, with Docker running.

**C1** - Next.js 16.5.3 app named garmin_training_web at the root with TypeScript, App Router, `@/*`, npm and no `src/` (WEB-01)
Proof: `grep -q '"name": "garmin_training_web"' package.json && grep -qx 'name: garmin_training_web' compose.yaml && grep -q '"next": "16.5.3"' package.json && test -f tsconfig.json && grep -q '"@/\*"' tsconfig.json && test -f app/page.tsx && test -f app/layout.tsx && test -f package-lock.json && test ! -e src`

**C2** - `docker compose up` serves the home page with HTTP 200 (WEB-02)
Proof: `docker compose up -d && code=$(curl -s -o /dev/null -w '%{http_code}' --retry 30 --retry-all-errors --retry-delay 2 http://localhost:4000/); docker compose down; test "$code" = 200`

**C3** - `web` is built from `Dockerfile.dev` on the Playwright image (WEB-03)
Proof: `grep -qx 'FROM mcr.microsoft.com/playwright:v1.66.1-noble' Dockerfile.dev && grep -q 'dockerfile: Dockerfile.dev' compose.yaml`

**C4** - Tailwind styles are applied to the home page (WEB-04)
Proof: run e2e | applies Tailwind styles to the home page

**C5** - Jest renders the home page heading (WEB-05)
Proof: run jest | renders the home page heading

**C6** - Playwright opens the home page in Chromium and finds its heading (WEB-06)
Proof: run e2e | shows the home page heading

**C7** - Lint and typecheck pass in the container (WEB-07)
Proof: `docker compose run --rm web bash -c "npm run lint && npm run typecheck" && grep -qF '"typecheck": "next typegen && tsc --noEmit"' package.json`

**C8** - `app/` holds only the generated files (WEB-08)
Proof: `test "$(ls app | tr '\n' ' ')" = "favicon.ico globals.css layout.tsx page.tsx " && test ! -e pages && test ! -e components`

**C9** - No `.env*` file is tracked and `.gitignore` ignores them (WEB-09)
Proof: `test -z "$(git ls-files '.env*' '**/.env*')" && grep -qx '.env\*' .gitignore`

**C10** - The CI workflow runs on push to `main` and on pull requests, through Docker Compose, and builds only through Playwright (WEB-10)
Proof: `f=.github/workflows/ci.yml; grep -q 'pull_request' $f && grep -q 'main' $f && for c in 'docker compose build' 'npm run lint' 'npm run typecheck' 'npm test' 'npm run test:e2e'; do grep -qF "$c" $f || exit 1; done && ! grep -qF 'npm run build' $f && grep -qF 'npm run build && npm run start' playwright.config.ts`

**C11** - The CI workflow only reads and publishes nothing (WEB-11)
Proof: `f=.github/workflows/ci.yml; grep -q 'contents: read' $f && ! grep -qiE ': *write|deploy|docker push|npm publish|gh release|secrets\.' $f`

**C12** - CLAUDE.md holds the overview, the commands and the conventions (WEB-12)
Proof: `for c in '## Overview' '## Commands' '## Conventions' 'docker compose up' 'npm run lint' 'npm run typecheck' 'npm test' 'npm run test:e2e' 'npm run build'; do grep -qF "$c" CLAUDE.md || exit 1; done`

**C13** - `.specs/` is tracked and `.specs/STATE.md` is ignored (WEB-13)
Proof: `git ls-files --error-unmatch .specs/features/frontend-app/spec.md >/dev/null && grep -qx '.specs/STATE.md' .gitignore && test -z "$(git ls-files .specs/STATE.md)"`

**C14** - `npm run build` passes in the container (WEB-14)
Proof: `docker compose run --rm web npm run build`

**C15** - The app, the configs and the tests are TypeScript (WEB-15)
Proof: `test -f jest.config.ts && test -f playwright.config.ts && test -f next.config.ts && test -z "$(git ls-files '*.js' '*.jsx' '*.cjs')" && test "$(git ls-files '*.mjs')" = "eslint.config.mjs"`

## Handoff

**Settled mid-build:** 2026-12-29 - user: "ao executar S1, lmebrar que o nome da app é garmin_training_web" (spec Q12, WEB-01); user: "fazer rodar na porta 4000" (spec Q14, WEB-02, WEB-06); user: "pode tirar a de build" (spec Q15, WEB-10, C10); first CI run on GitHub failed at Typecheck: `LayoutProps` not found, because a fresh checkout has no `next-env.d.ts` nor route types; `typecheck` now runs `next typegen` first, as the Next.js 16 CLI docs advise for CI (WEB-07, C7); create-next-app 16.5.3 generates no `postcss.config.mjs`, so WEB-15 and C15 name only `eslint.config.mjs`
**Dispatched:** 2026-12-29 - Verifier at `8eb955e` (diff empty tree..8eb955e) - returned PASS, no finding
**Walked:** none
