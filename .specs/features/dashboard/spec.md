# Dashboard Specification

**Approved**: 2026-12-31 - user: "Aprovo a spec"; the "Outros" exception and the Back button, same day - user: "Sim, usar Outros (Recommended)", "Pode ficar assim (Recommended)"; the month chart without scroll, same day - user: "sem scroll em tudo, sem /26, manter valor com decimal, sem em 2026 (depois vejo tratamento)"

## Problem Statement

The home page is still the one create-next-app generates, and the app shows no real training data. Issue #6 turns it into the Dashboard, with two charts built from the activities that garmin_training_data stores.

## Goals

- [ ] The header link reads "Dashboard" and opens the page with the two charts.
- [ ] The page shows the distance of each activity type and of each month of the current year, summed from the backend's activities.
- [ ] A backend failure is told apart from an empty history.

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Changes to garmin_training_data | Issue #6 changes only the front end |
| Portuguese names for the activity types | Q2: the translation will be made in garmin_training_data; until then the page shows the key the backend answers |
| Showing which year the months belong to | Q13: the user decides later |
| Months of previous years in the bar chart | Q6: only the current year |
| Starting a Garmin sync from the page | Q8: the dashboard only reads |
| Deploying the app or choosing a production backend address | Issue #6 defines only the local environment |
| Filters, periods and other metrics | Issue #6 names two charts of total distance |
| Kilometres in the pie legend | Q3 keeps the legend with the percentage only |
| A retry button | Q5: the visitor reloads the page |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | A backend failure looks like an empty history or like 0 km | DASH-17 |
| N2 | An activity of the period is added twice, left out, or counted in the wrong month | DASH-07, DASH-10, DASH-13 |
| N3 | Activity names, descriptions, heart rates or the backend address reach the browser | DASH-18 |
| N4 | The dashboard starts a Garmin sync or writes to the backend | DASH-19 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| `GET /activities` answers every stored activity in one array, with no pagination, and makes no request to Garmin | test | garmin_training_data `spec/requests/activities_index_spec.rb`, read 2026-12-31 at `0f7f8d1` |
| An empty database answers `200` with `[]` | test | the same file, "lists an empty array when no activity is stored" |
| `start_time_local` is the local wall-clock time as `YYYY-MM-DD HH:MM:SS`, with no zone | test | the same file, "lists every stored activity with its Garmin fields" |
| `distance` can be `null`; the sync refuses an activity with no start time or no type key | doc | garmin_training_data `docs/api.md`, `GET /activities` and `POST /activities/sync` |
| The backend sends no CORS header, so a browser on port 4000 cannot read it | doc | garmin_training_data `config/initializers/cors.rb`, all commented out |
| Rails in development refuses the host `host.docker.internal` and accepts names ending in `.localhost` | doc | `ALLOWED_HOSTS_IN_DEVELOPMENT` in actionpack 8.1.4.1, read in the backend image on 2026-12-31 |
| `distance` is in metres | vendor support | the backend's author, 2026-12-31: "distância está em metros, converter para kilometros no front"; the example in `docs/api.md` agrees (10012.5 in 3120.4 s at 3.209) |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Order of the pie slices | Largest distance first | Makes the legend read as a ranking | y - Q10 |
| Period of the pie chart | The whole history | Q6 limits only the months | y - Q10 |
| Clock that decides the current year | Brasília time (`America/Sao_Paulo`) | The container runs in UTC and would change the year three hours early | y - Q10 |
| Time limit for the backend | 5 seconds, then the failure notice | The backend reads only its own database | y - Q10 |
| While the data loads | The page title and the two card titles appear at once, each card with "Carregando dados…" | The page does not stay blank while the backend answers | y - Q10 |
| An activity with an unexpected format | The whole answer counts as a failure | Skipping it would leave an activity out of the totals (N2) | y - Q10 |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 A month with no activity between two months with activities: "Mostrar com 0 (Recommended)" - criteria DASH-11
- Q2 How the pie names each type: "para ajudar a definir, melhor a tradução no back ou front?", then "tradução vai ser no back, pora gora segue com o que vem de lá em inglês mesmo" - criteria DASH-21, Out of Scope, AD-006
- Q3 What the pie legend shows: "Só a %" - criteria DASH-09, Out of Scope
- Q4 Types with no distance: "Ocultar (Recommended)" - criteria DASH-08
- Q5 Backend off, slow or answering an error: "Aviso nos dois cards (Recommended)" - criteria DASH-17
- Q6 Where the month chart opens when it does not fit: "não entendi a dúvida", then "meses só do ano atual" - criteria DASH-10, DASH-22, Out of Scope
- Q7 When the data is read: "A cada abertura (Recommended)" - criteria DASH-06
- Q9 Unit of the distance: "distância está em metros, converter para kilometros no front" - criteria DASH-07, DASH-10
- Q8 What must never happen: "Falha parecer vazio (Recommended),Soma errada (Recommended),Dados pessoais vazarem (Recommended),Alterar o backend (Recommended)" - criteria DASH-07, DASH-10, DASH-13, DASH-17, DASH-18, DASH-19
- Q10 The eight defaults listed with the spec, the pie over the whole history included: "Aprovo a spec" - criteria DASH-07, DASH-15, DASH-17, DASH-22; Assumptions; the month label and the scroll were replaced by Q13
- Q11 More than 8 types are grouped in "Outros": "Sim, usar Outros (Recommended)" - criteria DASH-07, DASH-21
- Q12 The Back button may show the data of the last opening: "Pode ficar assim (Recommended)" - criteria DASH-06
- Q13 The horizontal scroll of the month chart: "achei que ficou ruim com scroll horizontal no segundo gráfico", then "sem scroll em tudo, sem /26, manter valor com decimal, sem em 2026 (depois vejo tratamento)" - criteria DASH-12, DASH-23, Out of Scope

## User Stories

### P1: Dashboard in the header ⭐ MVP

**User Story**: As a visitor, I want the header to name the Dashboard so that I know where my charts are.

**Why P1**: Asked by issue #6. Replaces UI-05 and UI-06 of ui-components.

**Acceptance Criteria**:

1. **DASH-01** The header SHALL show "Dashboard" as its only navigation link, in place of "Início".
2. **DASH-02** WHEN a visitor uses the "Dashboard" link THEN the app SHALL open `/`.
3. **DASH-03** WHILE the visitor is on `/` the header SHALL mark the "Dashboard" link as the current page, visually and to assistive technology, and SHALL NOT mark it on any other page.
4. **DASH-04** WHEN a visitor opens `/` THEN the page SHALL show the heading "Dashboard" and the cards "Distância por atividade" and "Distância por mês", in place of the generated content.

**Independent Test**: Open `/components/preview`, use "Dashboard" and see the two cards.

---

### P1: Distance per activity type ⭐ MVP

**User Story**: As a visitor, I want the distance of each activity type in a pie so that I see how my training is divided.

**Why P1**: Asked by issue #6.

**Acceptance Criteria**:

1. **DASH-05** WHEN a visitor opens the dashboard in the local environment THEN the app SHALL read the activities from `GET /activities` of the backend on port 3000 of the developer's machine.
2. **DASH-06** WHEN a visitor opens or reloads the dashboard THEN the charts SHALL show the activities the backend holds at that moment; returning with the browser's Back or Forward button MAY show the data of the last opening.
3. **DASH-07** The pie chart SHALL show, for each `type_key`, the sum of `distance` of its activities converted from metres to kilometres, the largest first; with more than 8 types it SHALL show the 7 largest and add the others up in a last slice "Outros" (UI-21).
4. **DASH-08** IF the distances of a type add up to 0 THEN the pie chart SHALL NOT show that type.
5. **DASH-09** The pie legend SHALL show each type's name and percentage, and the tooltip its name, kilometres and percentage.
6. **DASH-21** The dashboard SHALL name each type it shows, other than "Outros", with the `type_key` the backend answers, unchanged, such as `trail_running`.

**Independent Test**: With activities of 5000 m and 2500 m of one type and 2500 m of another, the pie shows 75% and 25%.

---

### P1: Distance per month ⭐ MVP

**User Story**: As a visitor, I want the distance of each month in bars so that I follow my training over time.

**Why P1**: Asked by issue #6.

**Acceptance Criteria**:

1. **DASH-10** The bar chart SHALL show, for each month of the current year with activities, the sum of `distance` of its activities converted from metres to kilometres, from the oldest month to the most recent.
2. **DASH-11** IF a month between the first and the last month of the current year with activities has none THEN the bar chart SHALL show it with the value 0.
3. **DASH-12** The bar chart SHALL label each month with its short Portuguese name, such as `Jan`, and without the year.
4. **DASH-13** The app SHALL take the month of an activity from the text of `start_time_local`, whatever the time zone of the server or of the browser.
5. **DASH-14** IF an activity has a `null` distance THEN the app SHALL count it as 0.
6. **DASH-22** IF no activity is from the current year THEN the bar chart SHALL show "Sem dados para exibir", while the pie chart still shows the history.
7. **DASH-23** WHILE the window is 375 px wide or wider the bar chart SHALL show every month without horizontal scroll, each value with at most one decimal place and no value over another.

**Independent Test**: In 2026, with activities at `2026-01-31 23:30:00` and `2026-03-01 00:10:00`, the bars are Jan, Fev with 0, and Mar.

---

### P1: States, privacy and window sizes ⭐ MVP

**User Story**: As a visitor, I want the page to say when it has no data or cannot load it so that I never read a wrong total.

**Why P1**: Q5 and Q8.

**Acceptance Criteria**:

1. **DASH-15** WHILE the backend has not answered the page SHALL show its heading and both card titles, each card with "Carregando dados…".
2. **DASH-16** WHEN the backend answers an empty list THEN both cards SHALL show "Sem dados para exibir".
3. **DASH-17** IF the backend cannot be reached, takes longer than 5 seconds, answers a status other than 200 or answers a body that is not a valid list of activities THEN both cards SHALL show "Não foi possível carregar os dados" and no chart.
4. **DASH-18** The app SHALL send to the browser only the chart labels and totals, and neither any other activity field nor the backend address.
5. **DASH-19** The app SHALL call the backend only with `GET /activities`.
6. **DASH-20** WHILE the window is 375 px wide the dashboard SHALL stack the two cards with no horizontal page scroll, and WHILE it is 1280 px wide it SHALL show them side by side.

**Independent Test**: Stop the backend and reload: both cards show the failure notice.

---

## Sources

- https://github.com/griseduardo/garmin_training_web/issues/6 - the header text, the backend, the two charts and the acceptance criteria
- garmin_training_data `docs/api.md` - the fields and errors of `GET /activities`
