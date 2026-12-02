# AGENTS.md

> Keep this file current. Whoever changes a rule, a folder or a dependency updates it in the same change. It stays tool-agnostic and never mentions anyone's local machine.

## What this is

The pilot for Permanent.org's new web app (Vision 2030). It lives next to the old web-app on the same site: the old app owns `/app/`, this one owns `/next/`. The pilot is a dashboard with two widgets, the new user checklist and the list of archives the user owns.

## Hard rules

- **Back end: stela only** (`/api/v2/...`). Never call the old PHP API (`/api/...` without `v2`). If stela lacks something, it gets built in stela first.
- **The old app is a black box.** Everything we know about it (the `AUTH_TOKEN` localStorage key, its login URL and the URLs the menu links to) lives in `src/app/core/legacy-app/legacy-app-contract.ts`. Don't reference the old app anywhere else, and never import its code.
- **Widgets come from Angular Material.** Build our own parts only when Material has nothing that fits.
- **The repo is public.** No secrets, tokens, `.env` values or personal data, anywhere.
- **Every change includes unit tests and automated tests.** A change isn't done until the definition of done in [`ai/angular-best-practices.md`](ai/angular-best-practices.md#definition-of-done) passes.

## Stack

Angular 22 (standalone, zoneless, signals), Angular Material 3, TypeScript 6, SCSS, Vitest, Playwright for automated tests, Storybook 10 (`@storybook/angular-vite`), ESLint (`angular-eslint`) and Prettier. Node `>=24.15` (see `.node-version`).

## Commands

| What                                       | Command                        |
| ------------------------------------------ | ------------------------------ |
| Dev server (port 4300, served at `/next/`) | `npm start`                    |
| Unit tests, watch / once                   | `npm test` / `npm run test:ci` |
| Lint (ESLint, `e2e/` type check, Prettier) | `npm run lint`                 |
| Automated tests against devenv             | `npm run e2e`                  |
| Auto-fix formatting and lint               | `npm run format`               |
| Production build                           | `npm run build`                |
| Storybook                                  | `npm run storybook`            |

Before handing over a change, run the definition of done in [`ai/angular-best-practices.md`](ai/angular-best-practices.md#definition-of-done): `npm run format`, `npm run lint`, `npm run test:ci`, `npm run e2e`, `npm run build`.

## Layout

```
ai/          guidance for people and AI tools: angular-best-practices.md (architecture and definition of done)
e2e/         Playwright automated tests: tests/ (one spec per feature), support/, global-setup.ts (logs in once)
src/app/
  core/        app-wide singletons: auth (token, guard, interceptor), current account,
               stela URL helpers, legacy-app boundary, icon setup, layout shell (menu, toolbar)
  shared/      reusable, feature-agnostic pieces
    data-access/   helpers such as WidgetLoadState
    ui/            presentational components such as WidgetCard
  features/<feature>/
    data-access/   API types and a facade (signals) the page injects
    widgets/       presentational components, each with a spec and a stories file
    <feature>-page.ts   the smart component that wires facade → widgets
src/styles/    design tokens (CSS custom properties from Figma)
src/testing/   test-only helpers
```

## Conventions

- **Naming:** files use the 2025 Angular style (`dashboard-page.ts`, not `dashboard-page.component.ts`). Component selectors use the `pw-` prefix. Variables and functions get verbose, descriptive names.
- **Formatting:** tabs, single quotes, trailing commas (none in HTML). Prettier decides the rest.
- **Comments:** only for what the code can't say (an API quirk, a constraint), one line if possible.
- **Components:** standalone (don't set `standalone: true`), OnPush is the default in v22 (don't set it). Use `input()`, `output()`, `computed()`. Native control flow (`@if`, `@for`). Import only what the template uses (no `CommonModule`). `class`/`style` bindings instead of `ngClass`/`ngStyle`. Host bindings go in the `host` object, not `@HostBinding`/`@HostListener`. Signal Forms (`@angular/forms/signals`) for new forms. `NgOptimizedImage` for static images.
- **Smart vs presentational:** pages inject a facade; widgets only take inputs and emit outputs, so they render in Storybook without providers.
- **Data:** facades use `httpResource` and expose signals. Widgets receive a `WidgetLoadState` (`loading` / `error` / `ready`) and render all three states through `WidgetCard`.
- **Services:** use `@Service()` (Angular 22). Use `@Service({ autoProvided: false })` and `providers: [...]` on the page when the service should live and die with that page.
- **State:** signals and services. No NgRx.
- **Styling:** use the `--pw-*` tokens from `src/styles/_design-tokens.scss` instead of raw hex values. Use Material's override mixins (`mat.*-overrides`) to restyle Material parts.
- **Icons:** Material Symbols Outlined via `<mat-icon>`. Decorative icons get `aria-hidden="true"`.
- **Accessibility:** WCAG AA. The Storybook a11y addon fails a story on violations.

## Tests

- Every component, service, guard and interceptor gets a colocated `*.spec.ts` (Vitest via `ng test`).
- Use `TestBed` and `HttpTestingController`. Fake browser storage with `createInMemoryStorage` from `src/testing/`.
- `httpResource` settles asynchronously: after `flush()`, `await TestBed.inject(ApplicationRef).whenStable()` before asserting.
- Every widget gets a `*.stories.ts` covering ready, empty, loading and error.
- Every change gets automated tests in `e2e/tests/`: black-box, driven by roles and text, compared against the stela responses captured in the same run. The test account comes from a git-ignored `.env` (see `.env.example` and `e2e/README.md`).

## Design

The source is the Figma file "[App] Permanent", page "2030 • New Member Dashboard Onboarding". Desktop: frame `Files — Layout`. Mobile: `Stage 3 — Dashboard` and `Dashboard v.1 / First Archive`. Treat the Figma output as a visual reference and rebuild it with Material and our tokens.

## Local setup

See `README.md`. In short, the app runs behind the devenv nginx at `https://local.permanent.org/next/`, so it shares the old app's origin and login token.
