# CLAUDE.md

## Overview

`garmin_training_web` is the Next.js 16 front end (App Router, TypeScript, Tailwind 4) for the Garmin training data served by [garmin_training_data](https://github.com/griseduardo/garmin_training_data). For now it holds the page create-next-app generates and the first shared components, shown with sample data on `/components/preview`; the integration with the backend comes in later issues. Everything runs in Docker Compose: the `web` service is built from `Dockerfile.dev` on the official Playwright image (Node 26 and the browsers), with the repository mounted at `/app` and `node_modules` and `.next` in Docker volumes.

## Commands

Run every command from the repository root.

- Start the app on http://localhost:4000: `docker compose up --build`
- Stop the app: `docker compose down`
- Lint: `docker compose run --rm web npm run lint`
- Typecheck: `docker compose run --rm web npm run typecheck`
- Unit and component tests (Jest + Testing Library): `docker compose run --rm web npm test`
- End-to-end tests (Playwright, Chromium): `docker compose run --rm web npm run test:e2e`
- Production build: `docker compose run --rm web npm run build`
- Add a dependency: `docker compose run --rm web npm install <package>`

`bin/docker-dev-entrypoint` runs `npm install` whenever `package-lock.json` changes, so every command above sees the current dependencies. CI (`.github/workflows/ci.yml`) runs lint, typecheck, Jest and Playwright with the same commands; Playwright runs the production build before its tests, so CI has no separate build step. It runs them on every push to `main` and every pull request.

## Layout

- `app` - App Router pages, layout and global styles. `app/globals.css` holds every design color, for the light and the dark theme, as CSS variables exposed as Tailwind colors.
- `components` - shared components: `Header`, `Footer`, `Card`, `BarChart`, `PieChart` and the parts they use. The root layout shows the header and the footer on every page; new navigation links go in `components/NavLinks.tsx`.
- `lib/charts` - pure functions that validate, scale and format chart data; the charts draw their own SVG, with no chart library.
- `__tests__` - Jest and Testing Library tests (`*.test.tsx`).
- `e2e` - Playwright tests (`*.spec.ts`); Playwright builds and starts the app on port 4000 by itself.
- `.specs` - spec-driven feature specs; the decision log `.specs/STATE.md` and each feature's `proofs.md` and `verification.md` are local files that git ignores.

## Conventions

- Code, file names, commit messages and branch names are in English.
- Texts the user sees are in Brazilian Portuguese, and numbers follow the pt-BR format.
- No comments in code: names and small single-purpose components and functions carry the meaning.
- Code, configs and tests are TypeScript (`.ts`, `.tsx`); the only `.mjs` file is the generated `eslint.config.mjs`.
- Read the Next.js docs of the installed version before using a Next.js API: `docker compose run --rm web ls node_modules/next/dist/docs` (see `AGENTS.md`).
- Tests check what the user sees, through Testing Library queries and Playwright locators by role and text.
- Test names describe the behaviour in plain words and never carry a requirement ID tag such as `WEB-05`.
- Never read, print or commit `.env` files or any key, token or credential.
- `.specs/` is tracked in git and committed with the code of each slice, except `.specs/STATE.md` and each feature's `proofs.md` and `verification.md`, which git ignores.
