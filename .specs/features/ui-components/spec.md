# UI Components Specification

**Approved**: 2026-12-31 - user: "A1 - aceito A2 - aceito A3 - aceito A4 - aceito A5 - ser responsivo, tanto para tamanho desktop quanto mobile"; 404 page, same day - user: "só colocar na página, sem mexer na definição dela, assim como as outras"

## Problem Statement

The app has no visual components of its own: it shows only the page create-next-app generates. Later issues need a shared set of components with one look. This feature creates the first five, with a simple blue design, and a page where all of them can be seen.

## Goals

- [ ] Header, footer, card, vertical bar chart and pie chart are ready to be imported by any page.
- [ ] The five components share one blue design, in a light and a dark theme.
- [ ] `/components/preview` shows the five components with sample data.
- [ ] Each of the five components has passing tests with Jest and Testing Library.

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Data from garmin_training_data | Issue #4 asks only for visual components; the preview uses sample data |
| Header links other than "Início" | Q5: the user adds them as each page is implemented |
| A theme switch in the interface | Q4 follows the system preference, as the generated app does |
| Changes to the content of the generated home page | Issue #4 does not ask for it; the page only gains the header and footer, and its generated text stays in English until the page is replaced |
| Text, title and background of the 404 page | The page Next.js provides stays as it is and only gains the header and the footer (Q9) |
| Other chart types, stacked or grouped bars, several series | Issue #4 names one vertical bar chart and one pie chart |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | A bar or slice is drawn out of proportion to its value, or the bar axis does not start at zero | UI-12, UI-18 |
| N2 | Invalid data is drawn as if it were valid | UI-16, UI-23 |
| N3 | The sample data of the preview is presented as real training | UI-26 |
| N4 | A bar or slice is identified by color alone, without its name and value as text | UI-13, UI-19 |

## External behavior

None - the components call no third party and the preview uses sample data kept in the repository.

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Implicit-requirement dimensions | Input validation is covered by UI-15, UI-16, UI-22 and UI-23; the remaining dimensions are N/A for this scope | No persistence, authentication, external call or shared state | y - follows from A2 |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 The proposed design (dark blue header, white cards with a light blue border, blue bars, light blue footer) and the pie palette: "Aprovo, pizza B (Recommended)" - criteria UI-01, UI-20
- Q2 Where the header and footer appear: "Em todas as páginas" - criteria UI-03
- Q3 Language of the visible texts: "Inglês", replaced on 2026-12-31 by "quero mudar um ponto, na verdade vou usar a linguagem pt-BR mesmo ao inves de inglÊs" - criteria UI-05, UI-14, UI-15, UI-16, UI-19, UI-21, UI-22, UI-23, UI-26, UI-29
- Q4 Dark theme: "Claro e escuro" - criteria UI-01, UI-02
- Q5 What the header shows: "Nome + links mas só com o Início, o resto vou adicionando a medida que implementar" - criteria UI-04, UI-05, UI-06
- Q6 How the user reads exact values: "Texto + tooltip (Recommended)" - criteria UI-13, UI-17, UI-19, UI-24
- Q7 The preview page in the production build: "Sim, sempre (Recommended)" - criteria UI-25
- Q8 What must never happen: "Gráfico enganoso (Recommended),Exemplo como real (Recommended),Só cor identifica (Recommended)" - criteria UI-12, UI-13, UI-16, UI-18, UI-19, UI-23, UI-26
- A1 Pie chart with more than 8 items keeps the 7 largest and groups the rest as "Outros": "A1 - aceito" - criteria UI-21
- A2 Messages for empty and for invalid data: "A2 - aceito" - criteria UI-15, UI-16, UI-22, UI-23
- A3 Footer with "Garmin Training" and no year: "A3 - aceito" - criteria UI-07
- A4 Browser tab title "Garmin Training": "A4 - aceito" - criteria UI-08
- A5 Window widths: "A5 - ser responsivo, tanto para tamanho desktop quanto mobile" - criteria UI-28, UI-30
- Q9 The 404 page Next.js provides, in English and outside the design: "só colocar na página, sem mexer na definição dela, assim como as outras" - criteria UI-03, UI-08; Out of Scope

## Design colors

The light column is the proposal approved in Q1. The dark column is its counterpart for Q4.

| Role | Light | Dark |
| --- | --- | --- |
| Page background | `#f5f8fd` | `#0b1220` |
| Header background / text | `#1e40af` / `#ffffff` | `#172554` / `#ffffff` |
| Footer background / text | `#eff6ff` / `#1e3a8a` | `#0f1a30` / `#bfdbfe` |
| Card background / border | `#ffffff` / `#bfdbfe` | `#111c33` / `#1e3a8a` |
| Card title | `#1e3a8a` | `#bfdbfe` |
| Main text / secondary text | `#172033` / `#526077` | `#e2e8f0` / `#a3b1c9` |
| Bar | `#2563eb` | `#3b82f6` |
| Pie slices, in order | `#257de0`, `#f47230`, `#00b894`, `#f2a600`, `#ee7fac`, `#008a17`, `#6a4ce2`, `#ec4647` | `#338ced`, `#e76624`, `#00a888`, `#d28e05`, `#e24d8b`, `#0aac23`, `#9887ef`, `#eb6263` |

---

## User Stories

### P1: Header, footer and shared design ⭐ MVP

**User Story**: As a visitor, I want every page to have the same header, footer and blue look so that the app feels like one product.

**Why P1**: Every later page sits inside this frame.

**Acceptance Criteria** (each line is one EARS pattern, and starts with its requirement ID):

1. **UI-01** The five components SHALL use the colors of the `## Design colors` table for their roles.
2. **UI-02** WHILE the system preference is dark the app SHALL show the dark column of the `## Design colors` table, and the light column otherwise.
3. **UI-03** The app SHALL show the header at the top and the footer at the bottom of every page, `/`, `/components/preview` and the 404 page included.
4. **UI-04** WHEN a visitor uses the "Garmin Training" name in the header THEN the app SHALL open `/`.
5. **UI-05** WHEN a visitor uses the "Início" link, the only navigation link in the header, THEN the app SHALL open `/`.
6. **UI-06** WHILE the visitor is on `/` the header SHALL mark the "Início" link as the current page, visually and to assistive technology, and SHALL NOT mark it on any other page.
7. **UI-07** The footer SHALL show the text "Garmin Training".
8. **UI-08** The browser tab title SHALL be "Garmin Training" on every page except the 404 page.
9. **UI-29** The app SHALL declare `pt-BR` as the language of every page, and the header, the footer, the charts and the preview page SHALL show their texts in Brazilian Portuguese.

**Independent Test**: Open `/` in light and dark system themes: header, footer and colors match the table, and "Início" is marked as current.

---

### P1: Card ⭐ MVP

**User Story**: As the developer, I want a card so that pages group content in the same way.

**Why P1**: Asked by issue #4; the charts are shown inside cards.

**Acceptance Criteria**:

1. **UI-09** WHEN a page renders a card with a title and content THEN the card SHALL show the title as a heading and the content below it.
2. **UI-10** WHEN a page renders a card without a title THEN the card SHALL show its content and no heading.

**Independent Test**: Render a card with and without a title.

---

### P1: Vertical bar chart ⭐ MVP

**User Story**: As a visitor, I want to compare values in vertical bars so that I see at a glance which is larger.

**Why P1**: Asked by issue #4.

**Acceptance Criteria**:

1. **UI-11** WHEN a page gives the chart a title, a unit and a list of items with a label and a value THEN the chart SHALL show one vertical bar per item, in the order given.
2. **UI-12** The bar chart SHALL start its value axis at zero and draw each bar with a height proportional to its value, a value of 0 having no height.
3. **UI-13** The bar chart SHALL always show each item's label below its bar and its value above it, as text.
4. **UI-14** The charts SHALL format numbers in Brazilian Portuguese with at most one decimal place, such as `1.234,5`.
5. **UI-15** IF the list of items is empty THEN the bar chart SHALL show "Sem dados para exibir" and no bar.
6. **UI-16** IF any value is negative or not a finite number THEN the bar chart SHALL show "Dados do gráfico inválidos" and no bar.
7. **UI-17** WHEN a visitor points at a bar or focuses it with the keyboard THEN the chart SHALL show a tooltip with the item's label, value and unit, and SHALL hide it when the pointer or the focus leaves.

**Independent Test**: Render the chart with values 0, 50 and 100: the bars have heights in the ratio 0:1:2, each with its label and value.

---

### P1: Pie chart ⭐ MVP

**User Story**: As a visitor, I want to see the share of each part in a pie so that I understand how a total is divided.

**Why P1**: Asked by issue #4.

**Acceptance Criteria**:

1. **UI-18** WHEN a page gives the chart a title, a unit and a list of items with a label and a value THEN the pie SHALL draw one slice per item with an angle proportional to its share of the total, a single item with a value filling the whole pie and an item with value 0 having no slice.
2. **UI-19** The pie chart SHALL always show a legend with each item's color, label and percentage as text, the percentage with at most one decimal place, and `<0,1%` for a share above zero that would round to `0%`.
3. **UI-20** The pie chart SHALL color the slices in the order of the `## Design colors` table and never use one color for two slices.
4. **UI-21** WHEN the list holds more than 8 items THEN the pie chart SHALL keep the 7 with the largest values and add the others up in one last slice labelled "Outros".
5. **UI-22** IF the list of items is empty or every value is 0 THEN the pie chart SHALL show "Sem dados para exibir" and no slice.
6. **UI-23** IF any value is negative or not a finite number THEN the pie chart SHALL show "Dados do gráfico inválidos" and no slice.
7. **UI-24** WHEN a visitor points at a slice or focuses it with the keyboard THEN the chart SHALL show a tooltip with the item's label, value, unit and percentage, and SHALL hide it when the pointer or the focus leaves.

**Independent Test**: Render the chart with values 50, 25 and 25: the slices take a half, a quarter and a quarter, and the legend reads 50%, 25% and 25%.

---

### P1: Preview page and tests ⭐ MVP

**User Story**: As the developer, I want one page with every component so that I can see them before using them.

**Why P1**: Asked by issue #4.

**Acceptance Criteria**:

1. **UI-25** WHEN a visitor opens `/components/preview`, in development or in the production build, THEN the app SHALL answer HTTP status 200 and show the header, the footer, a card, a bar chart and a pie chart.
2. **UI-26** The preview page SHALL show the notice "Dados de exemplo. Não são atividades reais." above the components.
3. **UI-27** WHEN `npm test` runs in the `web` service THEN Jest SHALL run at least one Testing Library test for each of the five components and exit with status 0.
4. **UI-28** WHILE the window is 375 px wide or wider the pages SHALL have no horizontal page scroll, and a bar chart too wide for its card SHALL scroll inside the card.
5. **UI-30** WHILE the window is 375 px wide (mobile) the preview page SHALL show the card and the charts stacked in one column, and WHILE it is 1280 px wide (desktop) it SHALL show the two charts side by side.

**Independent Test**: Open `/components/preview` at 375 px and at desktop width, in both themes.

---

## Sources

- https://github.com/griseduardo/garmin_training_web/issues/4 - the five components, the blue design, the preview address, the tests and the acceptance criteria
- Design proposal shown in the planning conversation on 2026-12-31 - approved in Q1; its colors are in `## Design colors`
