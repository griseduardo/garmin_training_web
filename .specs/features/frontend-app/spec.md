# Frontend App Specification

**Approved**: 2026-12-29 - user: "a app tem typescript tambgém, do ponto 1 e 2 aceitos cvomo sugerido"

## Problem Statement

The Garmin training data served by garmin_training_data has no front end. A Next.js app will consume it, but first it needs a base: styling with Tailwind, unit and component tests with Jest and Testing Library, and end-to-end tests with Playwright. This feature creates only that base, running in Docker Compose and checked by CI, so later issues build screens on it.

## Goals

- [ ] A Next.js 16.5.3 app lives at the root of the repository and starts with `docker compose up`, with no Node installed on the host.
- [ ] Tailwind, Jest with Testing Library and Playwright each run at least one passing test inside the container.
- [ ] GitHub Actions runs lint, typecheck, Jest, Playwright and the build on every push to `main` and every pull request.

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Features or screens beyond the page create-next-app generates | Issue #2: "Desenvolvimento de funcionalidades ou telas" is out of scope |
| Integration with garmin_training_data | Issue #2: "Integração com o garmin_training_data" is out of scope |
| Deploy, hosting or publishing of any artifact | Not asked; N2 forbids it in CI |
| Production Docker image | Not asked; only the development setup |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | A `.env` file, key, token or credential is committed to the repository | WEB-09 |
| N2 | The CI workflow deploys or publishes anything | WEB-11 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| The image `mcr.microsoft.com/playwright:v1.66.1-noble` exists and ships Node and the Playwright browsers | doc + registry | 2026-12-29 `docker manifest inspect mcr.microsoft.com/playwright:v1.66.1-noble` succeeded; https://playwright.dev/docs/docker states the image ships Node.js and the browsers |
| GitHub-hosted `ubuntu-latest` runners have Docker Engine and Docker Compose v2 installed | doc | https://github.com/actions/runner-images (Ubuntu image readme lists Docker and Docker Compose v2) |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Scope size | Large: four slices in a tasks.md, no design.md | Generator, Docker, three test setups and CI; no architectural choice left open after Q1-Q8 | y - follows from Q1-Q8 |
| Local clone location | `/home/eduardohenriquegris/Documentos/projects/garmin_training_web`, beside garmin_training_data | The GitHub repository was empty and had no local clone | y - follows from Q1 |
| Implicit-requirement dimensions | Secrets (WEB-09) and CI side effects (WEB-11); remaining dimensions N/A for this scope | No endpoint, no data, no external call at runtime | y - follows from Q8 |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 How the app runs locally: "Docker Compose" - criteria WEB-02, WEB-03
- Q2 The page create-next-app generates: "Manter o boilerplate" - criteria WEB-05, WEB-06, WEB-08
- Q3 Requirement IDs in test names: "Mesmo padrão (Recommended)" - criteria WEB-05, WEB-06 (their tests carry no ID; every requirement is proven by a check in tasks.md)
- Q4 Project files beyond the app: ".specs/ versionado,CLAUDE.md,CI GitHub Actions" - criteria WEB-10, WEB-12, WEB-13; AD-001, AD-002
- Q5 Base stack (Next.js 16.5.3, Node 24, npm, TypeScript, ESLint, App Router, no src/, alias @/*): "Confirmo (Recommended)" - criteria WEB-01, WEB-07
- Q6 Playwright in Docker: "Imagem única (Recommended)" - criteria WEB-03, WEB-06
- Q7 CI: "Via Docker Compose (Recommended)" - criteria WEB-10, WEB-11
- Q8 Must never: "N1 e N2 (Recommended)" - criteria WEB-09, WEB-11
- Q9 Playwright browsers, Chromium only, and Q10 typecheck through `npm run typecheck` running `tsc --noEmit`: "do ponto 1 e 2 aceitos cvomo sugerido" - criteria WEB-06, WEB-07
- Q11 TypeScript: "a app tem typescript tambgém" - criteria WEB-01, WEB-15
- Q13 Node 26.15.1 from the Playwright image instead of the Node 24 of Q5: "Aceitar Node 26 (Recommended)" - criteria WEB-03
- Q14 Port: "fazer rodar na porta 4000" - criteria WEB-02, WEB-06
- Q15 Separate build step in CI, redundant with the build Playwright runs: "pode tirar a de build" - criteria WEB-10
- Q12 App name: "lmebrar que o nome da app é garmin_training_web" - criteria WEB-01


## User Stories

### P1: Next.js app running in Docker ⭐ MVP

**User Story**: As the developer of garmin_training_web, I want a Next.js app that starts in Docker Compose so that the next issues build screens right away.

**Why P1**: Every later frontend issue depends on it.

**Acceptance Criteria** (each line is one EARS pattern, and starts with its requirement ID):

1. **WEB-01** The repository SHALL hold a Next.js app at its root, named `garmin_training_web` in `package.json` and in `compose.yaml`, with `next` pinned to `16.5.3` in `package.json`, TypeScript, the App Router in `app/`, the import alias `@/*`, npm's `package-lock.json`, and no `src/` folder.
2. **WEB-02** WHEN the developer runs `docker compose up` at the repository root THEN the system SHALL start the `web` service and answer `GET http://localhost:4000/` with HTTP status 200, the app listening on port 4000 inside the container and on the host, with no Node installed on the host.
3. **WEB-03** The `web` service SHALL be built from `Dockerfile.dev` based on `mcr.microsoft.com/playwright:v1.66.1-noble` and its Node (26.15.1), and the same service SHALL run the dev server, Jest and Playwright.
4. **WEB-04** WHEN the home page is loaded in a browser THEN the system SHALL apply the CSS of the Tailwind 4 utility classes the page uses.
5. **WEB-07** WHEN `npm run lint` and `npm run typecheck` (`next typegen && tsc --noEmit`, so the Next.js route types exist on a fresh checkout) run in the `web` service THEN each SHALL exit with status 0.
6. **WEB-08** The app SHALL contain no pages, routes or components besides the files create-next-app generates in `app/` (`layout.tsx`, `page.tsx`, `globals.css`, `favicon.ico`).
7. **WEB-09** The repository SHALL NOT track any `.env*` file, and `.gitignore` SHALL ignore `.env*`.
8. **WEB-14** WHEN `npm run build` runs in the `web` service THEN it SHALL exit with status 0.
9. **WEB-15** The app, the Jest and Playwright configs and every test file SHALL be written in TypeScript (`.ts` or `.tsx`), with no tracked `.js`, `.jsx` or `.cjs` file; the only `.mjs` file create-next-app 16.5.3 generates, `eslint.config.mjs`, stays as generated.

**Independent Test**: At the repository root, `docker compose up` starts `web` and `curl -i localhost:4000/` answers 200.

---

### P1: Unit and component tests with Jest and Testing Library ⭐ MVP

**User Story**: As the developer, I want Jest with Testing Library ready so that each component comes with its tests.

**Why P1**: Asked by issue #2.

**Acceptance Criteria**:

1. **WEB-05** WHEN `npm test` runs in the `web` service THEN Jest SHALL run in a jsdom environment, render the generated home page with Testing Library, find its `h1` heading, and exit with status 0.

**Independent Test**: `docker compose run --rm web npm test` passes.

---

### P1: End-to-end tests with Playwright ⭐ MVP

**User Story**: As the developer, I want Playwright ready so that each flow comes with its end-to-end test.

**Why P1**: Asked by issue #2.

**Acceptance Criteria**:

1. **WEB-06** WHEN `npm run test:e2e` runs in the `web` service THEN Playwright SHALL start the app itself on port 4000, open the home page in Chromium (the only configured project), find its `h1` heading and a Tailwind style applied to the page, and exit with status 0.

**Independent Test**: `docker compose run --rm web npm run test:e2e` passes.

---

### P2: CI and project docs

**User Story**: As the developer, I want CI and a CLAUDE.md so that every change is checked and the conventions are written down.

**Why P2**: Chosen in Q4 beyond the issue's scope.

**Acceptance Criteria**:

1. **WEB-10** WHEN a commit is pushed to `main` or a pull request is opened or updated THEN the GitHub Actions workflow `.github/workflows/ci.yml` SHALL build the `web` service with Docker Compose and run lint, typecheck, Jest and Playwright inside it, with no separate build step because Playwright builds the app before its tests, failing the run if any of them fails.
2. **WEB-11** The CI workflow SHALL hold only `contents: read` permission and SHALL NOT deploy, push, release or publish anything.
3. **WEB-12** The repository SHALL hold a `CLAUDE.md` with an overview, the Docker Compose commands for start, lint, typecheck, Jest, Playwright and build, and the code conventions (English code, no comments, no secrets).
4. **WEB-13** The repository SHALL track `.specs/`, and `.gitignore` SHALL ignore `.specs/STATE.md`.

**Independent Test**: After a push, the CI run on GitHub is green; `CLAUDE.md` lists the commands and each one passes.

---

## Sources

- https://github.com/griseduardo/garmin_training_web/issues/2 - the scope, the acceptance criteria and the out-of-scope lines
- https://github.com/griseduardo/garmin_training_data - the sibling backend: Docker Compose setup, CLAUDE.md layout and the test-naming convention followed here
