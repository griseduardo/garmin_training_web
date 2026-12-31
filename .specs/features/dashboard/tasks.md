# Dashboard Tasks

**Approved**: 2026-12-31 - user: "Aprovo as fatias"

**Slice gate**: `docker compose run --rm web npx jest --verbose 2>&1` and `docker compose run --rm web npx playwright test --reporter=list`, with every test the slice names in `## Checks` passing
**Run jest**: `docker compose run --rm web npx jest --verbose 2>&1`
**Run e2e**: `docker compose run --rm web npx playwright test --reporter=list`
**Run dev**: `docker compose run --rm -v /app/.next web npx playwright test --config playwright.dev.config.ts --reporter=list`
**Build**: `docker compose run --rm web npm run typecheck; docker compose run --rm web npm run lint; docker compose run --rm web npm test; docker compose run --rm web npm run test:e2e`

Until S1 creates `playwright.dev.config.ts`, `Run dev` has nothing to run. Lint never runs at the same time as Playwright.

## Slices

- [x] **S1** The pie shows the distance of each type, read from the backend - DASH-05, DASH-07, DASH-18, DASH-19, DASH-21
  Where: `compose.yaml`, `playwright.config.ts`, `playwright.dev.config.ts`, `.github/workflows/ci.yml` (runs the dev check), `lib/backend/`, `lib/dashboard/distanceByActivity.ts`, `components/DashboardCharts.tsx`, `app/page.tsx`, `e2e/support/stubBackend.ts`, `e2e/dashboard.spec.ts`, `e2e/dev/`, `e2e/home.spec.ts`, `__tests__/page.test.tsx`
  Gate also runs: the `Run dev` line
- [x] **S2** The bars show the distance of each month of the current year - DASH-04, DASH-10..14, DASH-20, DASH-22, DASH-23
  Where: `lib/dashboard/distanceByMonth.ts`, `lib/dashboard/currentYear.ts`, `lib/dashboard/chartTitles.ts`, `components/ChartGrid.tsx`, `components/DashboardCharts.tsx`, `app/components/preview/page.tsx`, `components/BarChart.tsx`, `lib/charts/`, `jest.setup.ts`
- [x] **S3** Loading, empty and failure are told apart, with fresh data on each opening - DASH-06, DASH-15..17
  Where: `components/DashboardNotice.tsx`, `lib/backend/`
- [x] **S4** The header says Dashboard - DASH-01..03
  Where: `components/NavLinks.tsx`, `__tests__/Header.test.tsx`, `e2e/layout.spec.ts`
- [x] **S5** Types without distance left out, legend and tooltip proven - DASH-08, DASH-09
  Where: `lib/dashboard/distanceByActivity.ts`, `CLAUDE.md` (backend, `BACKEND_URL`, layout list)

## Checks

Test names carry no requirement ID, as `CLAUDE.md` asks, so each requirement is proven here by the name of its test.

**C1** - Dashboard is the only navigation link (DASH-01)
Proof: run jest | offers Dashboard as the only navigation link

**C2** - The link opens the dashboard (DASH-02)
Proof: run e2e | opens the dashboard from the Dashboard link

**C3** - Only the dashboard marks the link as current (DASH-03)
Proof: run jest | marks the Dashboard link as current only on the dashboard

**C4** - The page shows its heading and the two cards (DASH-04)
Proof: run e2e | shows the dashboard heading and the two chart cards

**C5** - The container reaches the developer's machine at the backend's port (DASH-05)
Proof: `docker compose run --rm web node -e 'const { hostname, port } = new URL(process.env.BACKEND_URL); require("node:dns").lookup(hostname, (error, address) => process.exit(!error && port === "3000" && address !== "::1" && !address.startsWith("127.") ? 0 : 1))'`

**C6** - Reloading or following the link shows new data (DASH-06)
Proof: run e2e | shows the current activities on every opening

**C7** - Metres are summed per type in kilometres, largest first (DASH-07)
Proof: run jest | sums the distance of each type in kilometres from the largest

**C8** - Types with no distance are left out (DASH-08)
Proof: run jest | leaves out the types with no distance

**C9** - The legend shows the percentage and the tooltip the kilometres (DASH-09)
Proof: run e2e | shows the percentage in the legend and the kilometres in the tooltip

**C10** - Metres are summed per month of the year, oldest first (DASH-10)
Proof: run jest | sums the distance of each month of the year in kilometres

**C11** - A month without activities is 0 (DASH-11)
Proof: run jest | fills a month without activities with zero

**C12** - Months carry the short name (DASH-12)
Proof: run jest | labels each month with its short name

**C13** - The month comes from the local text (DASH-13)
Proof: run jest | keeps the month of the local start time at the month limits

**C14** - A missing distance counts as 0 (DASH-14)
Proof: run jest | counts a missing distance as zero

**C15** - The cards say they are loading (DASH-15)
Proof: run e2e | shows the loading message while the backend answers

**C16** - An empty history shows the empty message (DASH-16)
Proof: run e2e | shows the empty message when there are no activities

**C17** - Every failure shows the failure notice (DASH-17)
Proof: run e2e | shows the failure notice when the backend fails

**C18** - The production build sends only labels and totals (DASH-18)
Proof: run e2e | sends only the chart totals to the browser

**C19** - The development server sends only labels and totals (DASH-18)
Proof: run dev | keeps the activity fields out of the development messages

**C20** - The backend only gets GET /activities (DASH-19)
Proof: run e2e | calls the backend only to list the activities

**C21** - Cards stack on mobile and sit side by side on desktop (DASH-20)
Proof: run e2e | stacks the dashboard cards on mobile and places them side by side on desktop

**C22** - Types keep the backend's key (DASH-21)
Proof: run jest | names each type with the key of the backend

**C23** - A year without activities empties only the bars (DASH-22)
Proof: run e2e | keeps the pie when the current year has no activities

**C24** - The twelve months fit without scroll (DASH-23)
Proof: run e2e | fits the twelve months in the card without scrolling

## Handoff

**Settled mid-build:** 2026-12-31, after S2 was shown - user: "mudar para layout de dois gráficos por linha na versão desktop"; DASH-20 already asks for it and moved from S5 to S2. The month chart without scroll (spec Q13) moved DASH-23 to S2 too
**Dispatched:** Verifier, once, after `check_proofs.py` passes at the S5 commit
**Walked:** 2026-12-31, on `next dev` with the real garmin_training_data on port 3000. The "Dashboard" link on `/components/preview` opens `/` and is underlined there. At 1280 px the two cards sit side by side: the pie shows running and walking, without strength_training, and its tooltip shows kilometres and percentage; the bars show Jan to Dez with Ago at 0, equal to sums computed apart from the app. At 375 px the cards stack, with every month in view and the values upright. No sign-in is needed. The loading, empty and failure states were seen only in the Playwright runs, with the stub backend
