# UI Components Tasks

**Approved**: 2026-12-31 - user: "Aprovo as fatias"

**Slice gate**: `docker compose run --rm web npx jest --verbose 2>&1` and `docker compose run --rm web npx playwright test --reporter=list`, with every test the slice names in `## Checks` passing
**Run jest**: `docker compose run --rm web npx jest --verbose 2>&1`
**Run e2e**: `docker compose run --rm web npx playwright test --reporter=list`
**Build**: `docker compose run --rm web npm run typecheck; docker compose run --rm web npm run lint; docker compose run --rm web npm test; docker compose run --rm web npm run test:e2e`

Playwright runs the production build before its tests, so the `Build` line has no separate build step.

## Slices

- [x] **S1** Header and footer in the blue design on every page - UI-02..08, UI-29
  Where: `app/globals.css`, `app/layout.tsx`, `components/Header.tsx`, `components/NavLinks.tsx`, `components/Footer.tsx`, `__tests__/Header.test.tsx`, `__tests__/Footer.test.tsx`, `e2e/layout.spec.ts`
- [x] **S2** Card and the preview page with its notice - UI-09, UI-10, UI-26
  Where: `components/Card.tsx`, `app/components/preview/page.tsx`, `__tests__/Card.test.tsx`, `e2e/preview.spec.ts`
- [x] **S3** Vertical bar chart, shown in the preview - UI-11..17
  Where: `components/BarChart.tsx`, `components/ChartTooltip.tsx`, `lib/charts/`, `__tests__/BarChart.test.tsx`
- [x] **S4** Pie chart, shown in the preview - UI-18..24
  Where: `components/PieChart.tsx`, `lib/charts/pieGeometry.ts`, `__tests__/PieChart.test.tsx`
- [x] **S5** Complete preview, responsive in both themes - UI-01, UI-25, UI-27, UI-28, UI-30
  Where: `app/components/preview/page.tsx`, `e2e/preview.spec.ts`, `CLAUDE.md` (overview and layout list)

## Checks

Test names carry no requirement ID, as `CLAUDE.md` asks, so each requirement is proven here by the name of its test.

**C1** - The five components use the design colors (UI-01)
Proof: run e2e | uses the design colors in the light theme

**C2** - The dark system preference shows the dark colors (UI-02)
Proof: run e2e | follows the dark system preference

**C3** - Header and footer frame every page, the 404 page included (UI-03)
Proof: run e2e | shows the header and the footer on every page

**C4** - The app name opens the home page (UI-04)
Proof: run e2e | opens the home page from the app name

**C5** - The only navigation link opens the home page (UI-05)
Proof: run e2e | opens the home page from the Início link

**C6** - Only the home page marks the link as current (UI-06)
Proof: run jest | marks the Início link as current only on the home page

**C7** - The footer shows the app name (UI-07)
Proof: run jest | shows the app name in the footer

**C8** - The tab title is the app name (UI-08)
Proof: run e2e | shows the app name in the browser tab

**C9** - The card shows its title as a heading and its content (UI-09)
Proof: run jest | shows the title as a heading and the content

**C10** - A card without a title has no heading (UI-10)
Proof: run jest | shows only the content when there is no title

**C11** - One bar per item, in order (UI-11)
Proof: run jest | draws one bar per item in the given order

**C12** - Bar heights are proportional from zero (UI-12)
Proof: run jest | draws bar heights proportional to the values from zero

**C13** - Labels and values are always visible (UI-13)
Proof: run jest | shows the label and the value of every bar

**C14** - Numbers follow the pt-BR format (UI-14)
Proof: run jest | formats numbers in Brazilian Portuguese with one decimal place

**C15** - The empty bar chart shows its message (UI-15)
Proof: run jest | shows the empty message instead of the bars

**C16** - Invalid values stop the bar chart (UI-16)
Proof: run jest | shows the invalid data message instead of the bars

**C17** - The bar tooltip follows pointer and focus (UI-17)
Proof: run jest | shows the bar tooltip on hover and on focus

**C18** - Slice angles are proportional (UI-18)
Proof: run jest | draws slice angles proportional to the values

**C19** - The legend names every item and its share (UI-19)
Proof: run jest | shows the label and the percentage of every item in the legend

**C20** - Each slice has its own color, in order (UI-20)
Proof: run jest | gives each slice its own color in the palette order

**C21** - More than 8 items are grouped (UI-21)
Proof: run jest | groups the smallest items as Outros beyond eight items

**C22** - The empty pie shows its message (UI-22)
Proof: run jest | shows the empty message instead of the slices

**C23** - Invalid values stop the pie chart (UI-23)
Proof: run jest | shows the invalid data message instead of the slices

**C24** - The slice tooltip follows pointer and focus (UI-24)
Proof: run jest | shows the slice tooltip on hover and on focus

**C25** - The production build serves the preview with the five components (UI-25)
Proof: run e2e | shows the five components in the preview

**C26** - The preview says its data is a sample (UI-26)
Proof: run e2e | warns that the preview data is a sample

**C27** - Each component has a Testing Library test file (UI-27)
Proof: `for c in Header Footer Card BarChart PieChart; do grep -q '@testing-library/react' __tests__/$c.test.tsx || exit 1; done && docker compose run --rm web npm test`

**C28** - Nothing scrolls the page sideways and a wide bar chart scrolls in its card (UI-28)
Proof: run e2e | keeps the page within a mobile window and scrolls the wide chart inside its card

**C29** - Pages are declared and written in pt-BR (UI-29)
Proof: run e2e | declares Brazilian Portuguese as the page language

**C30** - One column on mobile, charts side by side on desktop (UI-30)
Proof: run e2e | stacks the charts on mobile and places them side by side on desktop

## Handoff

**Settled mid-build:** none
**Dispatched:** none
**Walked:** 2026-12-31, on the production build. `/`: header, footer and "Início" underlined. Unknown address: the Next.js 404 page between header and footer, and "Início" goes back to `/`. `/components/preview`: the notice, the card and both charts in the light and dark themes and at 375 px; Tab reaches each bar and slice and shows its tooltip; a tap on the last bar at 375 px shows "Dez: 63 km" inside the card. No sign-in or stored data is needed.
