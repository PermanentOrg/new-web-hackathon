# Angular best practices

How we build this app, for people and AI tools alike. It adapts the team's [Enterprise Angular Architecture Specification](https://docs.google.com/document/d/1rUoEhtLAudd0zL9eT6-QZiembjQUztLevMJycaZ0Shc/edit) to this repo. Where the two disagree, this repo's rules in [`AGENTS.md`](../AGENTS.md) win, and the differences are listed at the end.

## Goals

- **Scalable:** adding a feature follows a predictable structure.
- **Maintainable:** clear lines between UI, state and data access.
- **Testable:** every layer can be tested on its own.
- **Fast:** signals give fine-grained UI updates.
- **Consistent:** the same patterns in every feature.
- **Separated:** business logic stays out of the UI.

## Layers

```
App shell (core/layout)  →  Page (smart, route-level)  →  Widgets (presentational)
                                    ↓
                             Facade (signals, logic)
                                    ↓
                       Data access (httpResource on stela)
```

| Layer   | Folder                        | Holds                                                                                                 | Never holds                             |
| ------- | ----------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Core    | `src/app/core/`               | App-wide singletons: auth, current account, stela URL helpers, the old-app contract, icons, the shell | Feature logic                           |
| Shared  | `src/app/shared/`             | Reusable, feature-agnostic UI (`ui/`) and helpers (`data-access/`)                                    | Business logic, references to a feature |
| Feature | `src/app/features/<feature>/` | `data-access/` (API types, mapping, facade), `widgets/`, and the `<feature>-page.ts`                  | Anything another feature imports        |

## UI

- **Pages** are the route entry points. They provide and inject a facade, wire its signals into widgets, and handle widget outputs. A page has no business logic and no state beyond route parameters.
- **Widgets** (presentational components) take `input()`s and emit `output()`s. No injected services, no HTTP, so they render in Storybook without providers. The only state they keep is UI state that belongs to them, such as which image failed to load.
- When a page grows past what one template can wire comfortably, split out a container component that owns one area of the page and talks to the facade. Until then, the page is the container.
- Components are standalone and OnPush by default (don't set either). Use native control flow (`@if`, `@for`), `class`/`style` bindings, and the `host` object for host bindings. Import only what the template uses.
- Widgets come from Angular Material. Restyle them with the `mat.*-overrides` mixins and the `--pw-*` tokens, never with raw hex values. Build our own parts only when Material has nothing that fits.
- Accessibility is WCAG AA. Decorative icons get `aria-hidden="true"`, and the Storybook a11y addon fails a story on violations.

## State

- **Local UI state:** signals (`signal`, `computed`) inside the component.
- **Feature state:** a facade per feature, marked `@Service({ autoProvided: false })` and provided by its page, so it lives and dies with the page. It holds the `httpResource`s, maps responses, and exposes readonly signals, typically a `WidgetLoadState` per widget (`loading` / `error` / `ready`).
- **App-wide state:** a root `@Service()` with signals, such as `CurrentAccountFacade`. **No NgRx.**
- Side effects that follow state, like polling while an avatar is generated, live in the facade as an `effect` with `onCleanup`, never in a widget.

## Data access

- **Stela only** (`/api/v2/...`), built with `buildStelaApiUrl`. Never call the old PHP API. If stela lacks something, it gets built in stela first.
- Response types live in the feature's `data-access/` folder and match stela's response shape.
- **Map before the UI sees it.** When a widget needs a different shape than stela returns, a pure mapping function in the facade (the spec's "adapter") turns the response into a list item or view model, like `toOwnedArchiveListItem`. Widgets never deal with raw responses that need reshaping.
- Everything the app knows about the old app (URLs, the token's storage key) lives in `src/app/core/legacy-app/legacy-app-contract.ts`. Nothing else references the old app.

## Routing

- Pages are lazy-loaded route entries behind `authenticatedGuard`, inside the app shell.
- Links that leave the app (old-app pages, the help desk) are plain `href`s built from the contract, not router links.

## Testing

Every change ships with **unit tests and automated (end-to-end) tests**. A change without both isn't done.

| Kind           | Tool                            | Lives in                           | Covers                                                                                                      |
| -------------- | ------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Unit           | Vitest via `ng test`, `TestBed` | `*.spec.ts` next to the code       | Facades (highest value), mapping functions, guards, interceptors, widgets' inputs and outputs               |
| Component docs | Storybook                       | `*.stories.ts` next to each widget | Ready, empty, loading and error states, with the a11y addon                                                 |
| Automated      | Playwright against devenv       | `e2e/tests/`                       | What a user does in a real session: login hand-off, navigation, what each widget shows from real stela data |

- Unit tests use `TestBed` and `HttpTestingController`. Fake browser storage with `createInMemoryStorage` from `src/testing/`. `httpResource` settles asynchronously, so `await TestBed.inject(ApplicationRef).whenStable()` after `flush()`.
- For timers, use Vitest fake timers and advance them a few milliseconds while awaiting `whenStable()`, because the zoneless scheduler itself runs on `setTimeout`.
- Automated tests are black-box: they log in through the old app, drive the real UI and compare what's on screen with the stela responses captured in the same run. Never hardcode an account's data. See [`e2e/README.md`](../e2e/README.md).
- Prefer the mechanism a user notices: an automated test checks the link takes you to the old app; a unit test checks the facade builds the right URL.

## Definition of done

Run these from the repo root, in this order. Every one must pass before a change is considered implemented, and before it's handed over for review.

1. `npm run format` — Prettier writes, ESLint fixes what it can.
2. `npm run lint` — ESLint (app and `e2e/`), the `e2e/` type check and the Prettier check. Fix by hand whatever `format` couldn't.
3. `npm run test:ci` — every unit test passes, including the new ones for this change.
4. `npm run e2e` — every automated test passes against devenv, including the new ones for this change.
5. `npm run build` — the production build succeeds.

And for the change itself:

- [ ] New or changed behaviour has unit tests next to the code.
- [ ] New or changed user-visible behaviour has automated tests in `e2e/tests/`.
- [ ] New or changed widgets have stories for ready, empty, loading and error.
- [ ] `AGENTS.md`, `README.md` or `docs/` are updated if a rule, folder, command or dependency changed.
- [ ] No secrets, tokens, `.env` values or personal data anywhere in the diff. The repo is public.

## Where this differs from the spec

| The spec says                                                  | This repo does                                                          | Why                                                                                                  |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| NgRx for global state (user, permissions, config, flags)       | Root services with signals, no NgRx                                     | `AGENTS.md` rules out NgRx. The pilot's only global state is the current account.                    |
| Screen → container → dumb component                            | Page → widgets, with a container only when a page outgrows its template | Two widgets per page don't need a separate container layer yet.                                      |
| API services returning Observables, then adapters, then models | `httpResource` in the facade, then a pure mapping function              | `httpResource` gives loading and error states as signals directly, which is what the widgets render. |
| `domain/<feature>/` with `feature-list/` and `feature-detail/` | `features/<feature>/` with `data-access/` and `widgets/`                | The layout in `AGENTS.md`. Revisit if a feature gets list and detail screens.                        |
| `customer-list.screen.ts`, `*.component.ts`                    | `dashboard-page.ts` (2025 Angular file names)                           | The naming rule in `AGENTS.md`.                                                                      |
| Angular Material wrapper components in `shared/`               | Material used directly, restyled with override mixins                   | Wrapping every Material part adds a layer we don't need yet. Wrap when two features share a styling. |
| Mock facades, not `HttpClient`, in tests                       | Facades are tested with `HttpTestingController`; widgets need no mocks  | Widgets don't inject facades, so there's nothing to mock there. Facades are tested at the HTTP edge. |
| "Integration testing: critical flows only"                     | Every change gets automated tests                                       | The team's rule for this repo.                                                                       |
| Storybook (marked as an open question)                         | Storybook for every widget                                              | Already in use, with the a11y addon.                                                                 |
