# Dashboard Design

**Spec**: `.specs/features/dashboard/spec.md`
**Status**: Approved
**Reviewed**: review.md

---

## Architecture Overview

The Next.js server reads the backend, checks and sums the activities, and gives the charts only labels and totals. The browser never calls the backend, which sends no CORS header. The page shell is static; the two cards stream in when the backend answers.

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js server
    participant G as garmin_training_data
    B->>N: GET /
    N-->>B: header, heading, two cards with the loading text
    N->>G: GET /activities (5 s limit)
    alt 200 with a valid list
        G-->>N: activities
        N-->>B: labels and totals for the two charts
    else failure of DASH-17
        N-->>B: two cards with the failure text
    end
```

**Alternatives rejected.** A Client Component calling the backend needs CORS there and exposes every activity field (N3). A Next.js route handler proxying to the browser adds an endpoint and a second request for the same result.

**Where the rules run.** Validation, sums, ordering, the month sequence and the current year are pure functions in `lib/`, reached by Jest. Streaming, the time limit and what reaches the browser are proven by Playwright on the production build.

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| `PieChart` | `components/PieChart.tsx` | Unchanged: its legend and tooltip already are DASH-09, and it groups past 8 items (UI-21) |
| `BarChart` | `components/BarChart.tsx` | Gains one optional prop, `fitsCard` |
| `Card` | `components/Card.tsx` | Holds the loading and failure texts |
| Empty message | `lib/charts/chartDataStatus.ts` | Both charts already show it for an empty list (DASH-16, DASH-22) |
| Two-column grid | `app/components/preview/page.tsx` | Same classes, `grid grid-cols-1 gap-4 lg:grid-cols-2` |

### Integration Points

| System | Integration Method |
| --- | --- |
| Local backend | `compose.yaml` gives `web` `extra_hosts: ["backend.localhost:host-gateway"]` and `BACKEND_URL: http://backend.localhost:3000`. Inside the container `localhost` is the container itself, and Rails refuses `host.docker.internal`. Probed on 2026-12-31: Node in the container reaches a port published on the host by this name, and Rails' host check accepts it |
| Playwright | `webServer` becomes a list: the stub backend on port 4001, and the app with `env: { BACKEND_URL: "http://localhost:4001" }`. CI needs no backend. `playwright.dev.config.ts` runs `e2e/dev/` against `next dev` with the same stub; `playwright.config.ts` ignores that folder. The dev run mounts an anonymous volume on `/app/.next`, so it never touches the build folder of a running app |

---

## Components

### NavLinks

- **Location**: `components/NavLinks.tsx`
- **Change**: the constant becomes `[{ href: "/", label: "Dashboard" }]`

### Home page

- **Location**: `app/page.tsx`, a synchronous Server Component that replaces the generated content
- **Structure**: a `<main>` with the preview page's classes, an `<h1>` "Dashboard", and `<Suspense fallback={<DashboardNotice message="Carregando dados…" />}><DashboardCharts /></Suspense>`

### DashboardCharts

- **Location**: `components/DashboardCharts.tsx`, an async Server Component with no props
- **Order**: `await connection()`, so the build never calls the backend; `readDashboardTotals(currentYear(new Date()))`; on failure `<DashboardNotice message="Não foi possível carregar os dados" />`; otherwise a `ChartGrid` with `PieChart` and `BarChart fitsCard`, both with the unit `km`

### DashboardNotice

- **Location**: `components/DashboardNotice.tsx`
- **Interfaces**: `DashboardNotice({ message: string })`: a `ChartGrid` with one `Card` per chart title, each holding the message

### ChartGrid

- **Location**: `components/ChartGrid.tsx`, used by the two components above and by the preview page
- **Interfaces**: `ChartGrid({ children: ReactNode })`

### BarChart

- **Location**: `components/BarChart.tsx`
- **Change**: `fitsCard?: boolean`, false by default, so the preview keeps its scroll (UI-28). When true, `lib/charts/useElementWidth.ts` measures the box with a `ResizeObserver` and `barGeometry(items, availableWidth)` narrows the columns to fit. When the longest value is wider than a column, every value is drawn upright above its bar and the plot leaves room for it

### Backend reading

- **Location**: `lib/backend/`
- **Interfaces**:
  - `readDashboardTotals(year: number): Promise<DashboardTotals>` in `readDashboardTotals.ts` - one `node:http` GET of `${BACKEND_URL}/activities`. Parsing, validation and sums run inside the response callback, and the only promise resolves with the totals or `failed`. It never rejects
  - One 5-second timer covers the whole exchange, body included; when it fires, the request is destroyed and the result is `failed`. `node:http` follows no redirect, so any status other than 200 is `failed`
  - No `await` ever holds the body, the response or the address: in `next dev`, React sends the values a Server Component awaits to the browser as debug data (review R1)
  - `parseActivities(body: unknown): Activity[] | null` in `parseActivities.ts` - `null` when the body breaks a rule of `## Data Models`

### Dashboard rules

- **Location**: `lib/dashboard/`
- **Interfaces**:
  - `distanceByActivity(activities: Activity[]): ChartItem[]` - sums metres per `typeKey` in a `Map`, drops sums of 0, divides by 1000, sorts by distance and then by name
  - `distanceByMonth(activities: Activity[], year: number): ChartItem[]` - keeps the activities whose text starts with the year, sums metres per month, fills the months between the first and the last, divides by 1000
  - `currentYear(now: Date): number` - the year in `America/Sao_Paulo`, by `Intl.DateTimeFormat`
  - `chartTitles` in `chartTitles.ts` - the two card titles, shared by the charts and the notice

### Stub backend

- **Location**: `e2e/support/stubBackend.ts`, run by `node`, which strips the types
- **Interfaces**: `GET /activities` answers the current scenario; `PUT /scenario` sets `{ status, body, delayMs }`; `GET /requests` lists the method and path of every request except those to `/scenario` and `/requests`
- **Isolation**: only `e2e/dashboard.spec.ts` sets scenarios, and its tests run in order in one worker. The other specs open `/` but assert nothing that depends on the data

---

## Data Models

```typescript
type Activity = { typeKey: string; startTimeLocal: string; distance: number | null };

type DashboardTotals =
  | { status: "loaded"; byActivity: ChartItem[]; byMonth: ChartItem[] }
  | { status: "failed" };
```

A body is valid when it is an array and, in every element, `type_key` is a non-empty string, `start_time_local` is `YYYY-MM-DD HH:MM:SS` with a month from 01 to 12, and `distance` is `null` or a finite number of at least 0. `parseActivities` copies only these three fields. The month and the year are read from the text; no `Date` is built from it. Uniqueness comes from the backend's unique index on `activity_id`.

---

## Error Handling

`readDashboardTotals` turns every failure into `{ status: "failed" }` and logs the reason on the server: the status, the error name or "invalid activities body", never the body. A missing `BACKEND_URL` is a failure like the others.

---

## Must never

| # | Mechanism |
| --- | --- |
| N1 | `DashboardTotals` separates `failed` from an empty list, and `DashboardCharts` returns the notice before any chart is built |
| N2 | One invalid activity fails the whole answer; the month comes from the text; sums run over the full list, which the backend does not paginate |
| N3 | `parseActivities` drops every other field on the server, the Client Components receive only `ChartItem[]`, and `BACKEND_URL` has no `NEXT_PUBLIC_` prefix. The reader's promise resolves only with totals, so the `next dev` debug data holds nothing else. Two tests look for the other fields and the address: one in the responses of the production build, one in the responses and WebSocket frames of `next dev` |
| N4 | `readDashboardTotals` is the only code that calls the backend, with a fixed path and the GET method |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| Existing tests assert the generated home page and "Início" | `e2e/home.spec.ts:8`, `__tests__/page.test.tsx:9`, `__tests__/Header.test.tsx:19`, `e2e/layout.spec.ts:29` | They fail by design | Updated to the new texts in the slice that changes them, with no test removed; `main` stays a flex column |
| Jest cannot render an async component inside a tree | `__tests__/page.test.tsx` | The page test would fail | The page test mocks `DashboardCharts`; the `DashboardCharts` test awaits the component and renders its result |
| The backend must run and publish port 3000 on the host | `compose.yaml` | The failure notice appears | `CLAUDE.md` says how to start it |
| `CLAUDE.md` describes the generated page and no backend | `CLAUDE.md` `## Overview` | Stale guidance | The last slice updates it |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Who reads the backend | The Next.js server, at the address in `BACKEND_URL` (AD-007) | No CORS needed and no personal field reaches the browser |
| `connection()` instead of `io()` | `connection()` | The result must wait for a real visit (DASH-06) |
| `node:http` instead of `fetch` | `node:http` with a callback | Next.js and React record what `fetch` returns and send it to the browser in `next dev` |
| Docker host networking | Rejected | It would make `localhost:3000` literal, but needs an opt-in on Docker Desktop |
