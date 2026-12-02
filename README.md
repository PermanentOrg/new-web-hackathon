# new-web-hackathon

Pilot for Permanent.org's new web app (PER-10916): a dashboard with the new user checklist and the list of archives you own, built as a separate Angular 22 + Angular Material app that sits next to the old web-app on the same site.

- The old app keeps `/app/`. This app is served at `/next/`.
- Login stays in the old app. This app reads the `AUTH_TOKEN` it leaves in localStorage and talks only to stela (`/api/v2`).
- Rules for people and AI assistants: [AGENTS.md](AGENTS.md). Blockers and lessons from the pilot: [docs/pilot-notes.md](docs/pilot-notes.md).

## Prerequisites

- Node `>=24.15` (`.node-version` pins 24.22.3; Angular CLI 22.3 refuses older 24.x).
- The [devenv](https://github.com/PermanentOrg/devenv) stack running, with `local.permanent.org` resolving to `127.0.0.1` and its certificate trusted.

## One-time devenv change

The app has to share the old app's origin (`https://local.permanent.org`): the old PHP API only allows CORS from that origin, and localStorage is per origin. Add this block to devenv's `nginx.conf`, next to the other `location` blocks:

```nginx
location /next/ {
  proxy_pass http://host.docker.internal:4300;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
}
```

Then restart the load balancer, because `nginx.conf` is bind-mounted as a single file and an edit doesn't always reach the running container:

```sh
docker restart permanent-load_balancer-1
```

## Run it

```sh
npm install
npm start
```

1. Open `https://local.permanent.org/next/`. If you aren't logged in, you're sent to the old app's login.
2. Log in. The old app takes you to your private files at `/app/private`, as it always does (there's no "return to" yet), so open `https://local.permanent.org/next/` again.

## Scripts

| Command                        | What it does                                |
| ------------------------------ | ------------------------------------------- |
| `npm start`                    | Dev server on port 4300, served at `/next/` |
| `npm test` / `npm run test:ci` | Vitest unit tests, watch / once             |
| `npm run lint`                 | ESLint, `e2e/` type check, Prettier check   |
| `npm run e2e`                  | Playwright automated tests against devenv   |
| `npm run format`               | Prettier write + ESLint fix                 |
| `npm run build`                | Production build to `dist/permanent-web`    |
| `npm run storybook`            | Storybook on port 6006                      |
