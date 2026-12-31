# CLAUDE.md

## Overview

`garmin_training_web` is the Next.js 16 front end (App Router, TypeScript, Tailwind 4) for the Garmin training data served by [garmin_training_data](https://github.com/griseduardo/garmin_training_data). The home page is the Dashboard, with the distance per activity type and per month of the current year; `/components/preview` shows the shared components with sample data. Everything runs in Docker Compose: the `web` service is built from `Dockerfile.dev` on the official Playwright image (Node 26 and the browsers), with the repository mounted at `/app` and `node_modules` and `.next` in Docker volumes.

## Commands

Run every command from the repository root.

- Start the app on http://localhost:4000: `docker compose up --build`
- Show real data: start garmin_training_data on port 3000 of the same machine (`docker compose up` in its repository); without it the Dashboard shows the failure notice
- Stop the app: `docker compose down`
- Lint: `docker compose run --rm web npm run lint`
- Typecheck: `docker compose run --rm web npm run typecheck`
- Unit and component tests (Jest + Testing Library): `docker compose run --rm web npm test`
- End-to-end tests (Playwright, Chromium): `docker compose run --rm web npm run test:e2e`
- Development server privacy test (Playwright on `next dev`): `docker compose run --rm -v /app/.next web npx playwright test --config playwright.dev.config.ts`
- Production build: `docker compose run --rm web npm run build`
- Add a dependency: `docker compose run --rm web npm install <package>`

`bin/docker-dev-entrypoint` runs `npm install` whenever `package-lock.json` changes, so every command above sees the current dependencies. CI (`.github/workflows/ci.yml`) runs lint, typecheck, Jest, Playwright and the privacy test with the same commands; Playwright runs the production build before its tests, so CI has no separate build step. It runs them on every push to `main` and every pull request.

## Layout

- `app` - App Router pages, layout and global styles. `app/globals.css` holds every design color, for the light and the dark theme, as CSS variables exposed as Tailwind colors.
- `components` - shared components: `Header`, `Footer`, `Card`, `BarChart`, `PieChart`, `ChartGrid` and the parts they use, plus the Dashboard's `DashboardCharts` and `DashboardNotice`. The root layout shows the header and the footer on every page; new navigation links go in `components/NavLinks.tsx`.
- `lib/charts` - pure functions that validate, scale and format chart data; the charts draw their own SVG, with no chart library.
- `lib/backend` - reads `GET /activities` on the server, at the address in `BACKEND_URL` (set in `compose.yaml`), and answers only totals.
- `lib/dashboard` - pure functions that sum the activities per type and per month.
- `__tests__` - Jest and Testing Library tests (`*.test.tsx`).
- `e2e` - Playwright tests (`*.spec.ts`); Playwright builds and starts the app on port 4000 and a stub backend on port 4001 (`e2e/support`) by itself. `e2e/dev` runs only with `playwright.dev.config.ts`. Only `e2e/dashboard.spec.ts` changes what the stub answers.
- `.specs` - spec-driven feature specs; the decision log `.specs/STATE.md` and each feature's `proofs.md` and `verification.md` are local files that git ignores.

## Conventions

- Code, file names, commit messages and branch names are in English.
- Texts the user sees are in Brazilian Portuguese, and numbers follow the pt-BR format.
- No comments in code: names and small single-purpose components and functions carry the meaning.
- Code, configs and tests are TypeScript (`.ts`, `.tsx`); the only `.mjs` file is the generated `eslint.config.mjs`.
- Only the Next.js server calls the backend. A Server Component never awaits a raw backend answer, `fetch` included: `next dev` sends awaited values to the browser. Follow `lib/backend/readDashboardTotals.ts`, which resolves only with what the page shows.
- Read the Next.js docs of the installed version before using a Next.js API: `docker compose run --rm web ls node_modules/next/dist/docs` (see `AGENTS.md`).
- Tests check what the user sees, through Testing Library queries and Playwright locators by role and text.
- Test names describe the behaviour in plain words and never carry a requirement ID tag such as `WEB-05`.
- Never read, print or commit `.env` files or any key, token or credential.
- `.specs/` is tracked in git and committed with the code of each slice, except `.specs/STATE.md` and each feature's `proofs.md` and `verification.md`, which git ignores.
