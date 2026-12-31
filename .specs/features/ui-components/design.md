# UI Components Design

**Spec**: `.specs/features/ui-components/spec.md`
**Status**: Approved
**Reviewed**: review.md

---

## Architecture Overview

Colors live once, as CSS variables in `app/globals.css`, and reach components as Tailwind utilities. The root layout frames every page with the header and the footer. Each chart is a Client Component that asks a pure function for its geometry and draws plain SVG inside a `Card`. No dependency is added (AD-004).

```mermaid
flowchart TD
    Tokens["app/globals.css: color variables"] --> Components
    Layout["app/layout.tsx"] --> Header --> NavLinks
    Layout --> Page["app/components/preview/page.tsx"]
    Layout --> Footer
    subgraph Components
      Header
      Footer
      Card
      BarChart --> Card
      PieChart --> Card
      BarChart --> ChartTooltip
      PieChart --> ChartTooltip
    end
    Page --> Card
    Page --> BarChart
    Page --> PieChart
    BarChart --> BarGeometry["lib/charts/barGeometry.ts"]
    PieChart --> PieGeometry["lib/charts/pieGeometry.ts"]
    BarChart --> Status["lib/charts/chartDataStatus.ts"]
    PieChart --> Status
```

**Where the rules run.** Validation, grouping, scaling, percentages and formatting are pure functions in `lib/charts/`. Jest reaches them through the rendered components.

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| Color variables and `@theme inline` | `app/globals.css` | Extend with the roles of the spec's `## Design colors` |
| `prefers-color-scheme` block | `app/globals.css` | Holds the dark column; no JavaScript decides the theme |
| `flex flex-col min-h-full` body | `app/layout.tsx` | Keeps the footer at the bottom: each page's root element has `flex-1` |
| Geist font variables | `app/layout.tsx` | Unchanged |

### Integration Points

| System | Integration Method |
| --- | --- |
| Generated home page | `app/page.tsx` is not edited; the layout adds header and footer around it. Its own zinc and black backgrounds cover the page background, because its content is out of scope |
| 404 page | The one Next.js provides, rendered inside the root layout; no `app/not-found.tsx` is created (spec Q9) |
| Existing tests | `__tests__/page.test.tsx` and `e2e/home.spec.ts` stay as they are and keep passing |

---

## Components

One component per file, the file named after the component, imported as `@/components/<Name>`.

### Color tokens

- **Location**: `app/globals.css`
- **Interfaces**: one variable per role and theme, exposed as Tailwind colors: `page`, `header`, `header-text`, `footer`, `footer-text`, `card`, `card-border`, `card-title`, `main-text`, `secondary-text`, `bar`, `slice-1` to `slice-8`. `--background` takes the page background and `--foreground` the main text, so `body` and the generated page keep working.

### Header

- **Purpose**: The app name and the navigation.
- **Location**: `components/Header.tsx`, a Server Component with no props
- **Interfaces**: a `<header>` holding a `next/link` "Garmin Training" to `/` and `<NavLinks />`

### NavLinks

- **Purpose**: The navigation links with the current page marked.
- **Location**: `components/NavLinks.tsx`, `"use client"`
- **Interfaces**: a `<nav aria-label="Navegação principal">` over one constant, `[{ href: "/", label: "Início" }]`. The link whose `href` equals `usePathname()` gets `aria-current="page"` and an underline
- **Dependencies**: `usePathname`. Every route is static, so no `Suspense` boundary is needed under `cacheComponents` (`node_modules/next/dist/docs/app/api-reference/functions/use-pathname.md`)

### Footer

- **Location**: `components/Footer.tsx`, a Server Component with no props
- **Interfaces**: a `<footer>` with the text of UI-07

### Card

- **Location**: `components/Card.tsx`, usable from server and client components
- **Interfaces**: `Card({ title?: string, children: ReactNode })`: a `<section>`; the title is an `<h2>`

### BarChart

- **Location**: `components/BarChart.tsx`, `"use client"`
- **Interfaces**: `BarChart({ title: string, unit: string, items: ChartItem[] })`
- **Structure**: a `Card` with the title, the unit as secondary text, then the chart box: the tooltip, and an `overflow-x-auto` element holding an SVG at its natural width. The SVG never scales, so its text keeps its size
- **Marks**: one focusable group per item, `tabIndex={0}`, `role="img"`, `aria-label` such as `Set: 68 km`. A transparent rectangle covers the whole band, so a bar of value 0 can still be pointed at. The bar is a `<rect>` with `data-testid="bar"`, 24 px wide

### PieChart

- **Location**: `components/PieChart.tsx`, `"use client"`
- **Interfaces**: `PieChart({ title: string, unit: string, items: ChartItem[] })`
- **Structure**: a `Card` with the title, a 160 px SVG and a legend list that wraps below the pie when there is no room beside it. Long labels break onto new lines
- **Marks**: one focusable group per slice, with the same attributes as a bar, `aria-label` such as `Corrida: 48 km (48%)`. The shape is a `<path>`, or a `<circle>` when one item is the whole total, with `data-testid="slice"`. A 1 px stroke in the card color separates neighbors

### ChartTooltip

- **Location**: `components/ChartTooltip.tsx`
- **Interfaces**: `ChartTooltip({ text: string, position: number })`: an HTML element with `role="tooltip"`; `position` goes from 0 (left edge of the chart box) to 1 (right edge)
- **Placement**: absolute, at the top of a relative chart box that does not scroll, in a 40 px row reserved above the plot or the pie. `left: position * 100%` with `translateX(-position * 100%)` keeps it inside the box at any width; `max-width: 100%` wraps a long text. It ignores the pointer
- **Position**: in the bar chart, the center of the bar minus the scroll offset, divided by the visible width and clamped to 0..1, recomputed when the box scrolls; 0.5 when the width is 0. In the pie chart, always 0.5
- **Colors**: the header background and text, with the card border
- **Behavior**: each chart holds one `activeIndex: number | null`. Pointer enter and focus set it; pointer leave and blur clear it. The text equals the mark's `aria-label`

### Chart functions

- **Location**: `lib/charts/`
- **Interfaces**:
  - `chartDataStatus(items: ChartItem[]): "ready" | "empty" | "invalid"` - invalid is decided before empty
  - `barGeometry(items: ChartItem[]): BarGeometry` - axis maximum, ticks, band width and one rectangle per item
  - `pieGeometry(items: ChartItem[]): Slice[]` - groups past 8 items, then computes share, angles and color index
  - `formatNumber(value: number): string` and `formatShare(share: number): string` - one `Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 })`

### Preview page

- **Location**: `app/components/preview/page.tsx`, a Server Component with its sample data in the same file
- **Interfaces**: a `<main className="flex-1">` with an `<h1>` "Componentes", the notice of UI-26, one `Card` and the two charts in a grid: `grid-cols-1 lg:grid-cols-2`, whose `minmax(0, 1fr)` tracks let a wide chart scroll inside its card. The bar sample has 12 months with whole numbers, wider than the card at 375 px; the pie sample has 4 items. The header and the footer shown are the layout's own; the page does not render them twice

---

## Data Models

```typescript
type ChartItem = { label: string; value: number };

type Bar = { item: ChartItem; x: number; y: number; width: number; height: number };

type BarGeometry = {
  width: number;
  height: number;
  bandWidth: number;
  ticks: { value: number; y: number }[];
  bars: Bar[];
};

type Slice = {
  item: ChartItem;
  share: number;
  startAngle: number;
  endAngle: number;
  colorIndex: number;
};
```

---

## Geometry rules

- **Bar axis**: from 0 to the smallest 1, 2 or 5 times a power of ten that is at least the largest value, and never below 1, so the ticks stay exact with one decimal place. The maximum is capped at `Number.MAX_VALUE`, so it is always finite. Ticks: 0, the half and the maximum. The plot is 160 px tall; `height = value / axisMaximum * 160`.
- **Band width**: the larger of 40 px and the estimated width of the longest label or value (7 px per character plus 12 px), so texts never overlap. The space left of the axis is estimated the same way from the longest tick.
- **Pie**: slices start at the top and run clockwise in the order of the list. Each value is divided by the largest value before the sum, and `share` is computed on those, so huge values never overflow.
- **Grouping**: with more than 8 items, the 7 largest keep the order of the list and "Outros" comes last. On a tie the earlier item stays.
- **Colors**: by position in the list after grouping, items of value 0 included, so the legend and the slices always agree.

---

## Error Handling

`chartDataStatus` runs before any geometry. The pie chart also shows the empty message when the total is 0. The message replaces the whole chart below the card title.

---

## Must never

| # | Mechanism |
| --- | --- |
| N1 | `barGeometry` fixes the axis start at 0 and `pieGeometry` derives each angle from the share; neither takes an option that changes it. Tests compare drawn heights and angles with the values |
| N2 | `chartDataStatus` returns `invalid` before any geometry is computed, and the component returns the message without an SVG |
| N3 | The notice is a fixed paragraph of the preview page, above the components, and the sample data lives only in that page's file |
| N4 | `BarChart` always renders label and value as SVG text and `PieChart` always renders the legend; no prop turns them off |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| `usePathname` in the layout suspends under a future route with unknown dynamic params | `next.config.ts` (`cacheComponents: true`) | The build of that future route fails | Only static routes exist now; the issue that adds a dynamic route wraps `NavLinks` in `Suspense` |
| Four light slice colors have less than 3:1 contrast with the white card | spec `## Design colors` | A slice may be hard to see alone | The legend always gives color, label and percentage as text |
| Text width is estimated, not measured | `lib/charts/barGeometry.ts` | A very wide font could touch the next label | 7 px per character is above the average of the 12 px font used |
| `CLAUDE.md` says the app holds only the generated page | `CLAUDE.md` `## Overview` | Stale guidance | The last slice updates the overview and the layout list |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Chart drawing | Own SVG, no library (AD-004) | The user chose "SVG próprio (Recommended)" |
| Interface language | Brazilian Portuguese texts, English code (AD-005) | Spec Q3 |
| Colors and responsive tests | Playwright, with emulated color scheme and window size | jsdom applies neither the stylesheet nor the layout |
| Test selectors for shapes | `data-testid` on bars and slices only | A shape has no text; everything else is found by role and text |
