# Automated tests

End-to-end tests with [Playwright](https://playwright.dev), run against the app behind devenv at `https://local.permanent.org/next/`, logged in as a real local test account.

## Setup

1. Have devenv running with the `location /next/` block from the main [README](../README.md).
2. Create a test account in your local devenv. It should own **at least two archives**, or the archive-switch test skips itself.
3. Copy `.env.example` to `.env` in the repo root and fill in that account's email and password. `.env` is git-ignored. Never commit real values: this repo is public.

The dev server is started for you if it isn't already running on port 4300.

## Run

| Command               | What it does                                   |
| --------------------- | ---------------------------------------------- |
| `npm run e2e`         | Every automated test, headless                 |
| `npm run e2e -- --ui` | Playwright's UI mode, to watch and debug tests |
| `npm run e2e:report`  | Opens the HTML report of the last run          |

## How it works

- `global-setup.ts` signs in once through the old app's login page and saves the session to `e2e/.auth/session.json` (git-ignored, it holds the token). Every test reuses it.
- Tests run one at a time, because they share one account and switching archives changes that account's state.
- Two projects: `desktop` (1440×900) for everything, and `phone` (Pixel 7) for `phone.spec.ts`.

## Writing tests

- One spec file per feature, in `tests/`, named after what the user does: `dashboard.spec.ts`, `side-menu.spec.ts`.
- Black-box only. Drive the UI with roles, labels and text, the way a user would. Never import app code.
- Never hardcode an account's data. Capture the stela response in the same run (`support/stela-responses.ts`) and compare the screen with it.
- Keep tests independent of order, apart from the shared account. A test that changes the account's state says so.
- No secrets in code. Read them with `readRequiredEnvironmentVariable` from `support/e2e-environment.ts`.
