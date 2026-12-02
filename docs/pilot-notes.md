# Pilot notes (PER-10916)

What got in the way while building the dashboard pilot, what confused me, and what's still open. The story asked for exactly this, so I've tried to be honest rather than tidy.

## Blockers we hit

### 1. Sharing login with the old app needs a server rule, even locally

- **What happened:** my first plan was to have our dev server proxy `/app` and `/api` to devenv, so the old login would run on our origin. That can't work. The old PHP API only allows CORS from `https://local.permanent.org`, and the devenv build of the old app calls that absolute URL.
- **Fix:** serve the new app _through_ devenv nginx at `https://local.permanent.org/next/` (a `location /next/` block pointing at the dev server, see the README). Same origin, so the `AUTH_TOKEN` in localStorage is shared.
- **Cost:** a local change to the devenv repo for everyone working on this. It's the local twin of the per-address server rule the Vision 2030 plan already needs in every environment.
- **Gotcha:** devenv bind-mounts `nginx.conf` as a single file. After editing it, `nginx -s reload` read a stale, truncated copy. `docker restart permanent-load_balancer-1` fixed it.

### 2. No way back after login

The old login has no `returnTo`. A logged-out user who opens `/next/` is sent to `/app/auth/login`, then lands in their private files (`/app/private`), where the old app always goes after login, and has to open `/next/` again by hand. The plan already lists `returnTo` as an old-app change. The pilot shows it's needed from the very first piece, not later.

### 3. Toolchain friction on day one

- **Node:** Angular CLI 22.3 refuses Node older than 24.15 (I had 24.11.1). I installed 24.22.3 with nvm and pinned it in `.node-version`. Anyone on an older 24.x hits this first.
- **`ng new` in a non-empty repo:** it clashes with the existing `README.md`, so I generated the workspace elsewhere and copied it in.
- **npm 11.19 blocks install scripts** (esbuild, lmdb, msgpackr-extract) and asks for approval. The build and tests work without approving them, so I left them blocked.
- **`storybook init` installed far more than we need:** Chromatic, onboarding, a Vitest browser-test addon with its own `vitest.config.ts`, Playwright, `@angular-devkit/build-angular`, and three packages pinned to `latest`. Removing them dropped 434 packages. The first uninstall also failed on a peer conflict, because init had pinned `@types/node@^20`.
- **Storybook doesn't pick up global styles** (tokens, Material theme) unless the Storybook targets in `angular.json` list `styles` explicitly. Until I added that, the stories rendered unstyled.

## Design gaps and decisions I made on my own

These need a yes or no from design or product:

- **Fonts and icons.** The design uses _Usual_ (commercial) and _Font Awesome 6 Pro_ (paid). web-app has the Usual files, but I didn't copy them into this **public** repo without knowing the licence. For now it's Roboto and Material Symbols, so the type and a few icons look slightly different.
- **Archive list.** The Figma card (`Dashboard v.1 / First Archive`) has "My Archives / Others" tabs, a file count, an upload drop zone and "Manage members / Archive settings" rows. Per the scope I built **owned archives only** (`callerMembershipRole=owner`), with the created date in place of the file count, because stela's archive search doesn't return file counts. No tabs, no upload, no actions.
- **Checklist headline.** The design only shows "Halfway there! 🔥 / Keep going to unlock everything". I wrote the other states myself: "Let's get started" below half, "All done! 🎉" at 100%. The copy needs a design decision.
- **Checklist rows don't link anywhere yet.** In the design, unfinished rows have a chevron. Linking them means mapping each item to an old-app screen, which adds more references to the old app, so I left them out for the pilot.
- **"Create your first archive" is always shown as done.** Stela doesn't report the archive made at sign-up, so the old app overrides that step to completed (web-app `user-checklist.service.ts`), and we do the same. The old app only shows the checklist to owners of their default archive; the pilot shows it to everyone, so a user who owns no archive would also see the step as done.
- **Checklist titles** come from stela in Title Case ("Assign an Archive Steward"), while the design uses sentence case. I show stela's text as-is.
- **Hiding the checklist.** The old app lets people hide the checklist. I didn't look into where that setting is saved, so it isn't in the pilot. Worth checking whether stela covers it.
- **Side menu follows the "Web Layouts" frames.** Home stays in the new app; Public Gallery, Legacy Planning and App Files open the old app, and Help opens the old app's help desk in a new tab. The old app has no Legacy Planning page, so that item opens its archive settings dialog on the Legacy Planning tab. The Font Awesome icons are swapped for the closest Material Symbols. The current page gets Material's highlight, which the static frame doesn't show.
- **Account menu.** The account at the bottom opens a menu with only **Account settings** (the old app's account dialog). The old app's log out calls the PHP API, so there's no logout here until stela has one.
- **Opening an archive goes to the old app.** Clicking an archive opens `/app/private?targetArchiveNbr=<archiveNbr>`. The old app's root-folder resolver on `/app` switches to that archive (through the old PHP API, on its side) before showing its private files, so the new app never calls the PHP API itself. Stela's archive search already returns `archiveNbr`.
- **Archive profile images** come from stela's `thumbnailUrls` (smallest size first). An archive with no thumbnail, or whose thumbnail fails to load, shows its initials instead. While an archive's avatar is still being generated and it has no thumbnail yet, the dashboard reloads the archive list every 5 seconds until it has one, like the old app does. Unlike the old app, it gives up after one minute so a stuck avatar job doesn't poll forever; reloading the page, or the widget's retry button after an error, starts another minute.
- **Stela returns raw statuses from archive search.** `GET /archives` returns `archive.status` straight from the database (`status.archive.gen_avatar`, `status.generic.ok`), while the API docs and `GET /archives/:archiveId` use `generate-avatar` / `ok`. The pilot accepts both. Worth a stela ticket to map them in `search_archives.sql`.
- **Paging:** the archive list asks for 50 owned archives and doesn't page further.
- **"Create an Archive" is a stub.** The button from the Figma archive card is there but does nothing yet: the widget emits `createArchiveRequested` and the page doesn't handle it. The old app creates archives through the old PHP API (`/api/archive/post`); stela has `POST /api/v2/archives`, so wiring it up means building the create-archive form in the new app.

## What worked well

- **Stela already had both endpoints** (`GET /events/checklist`, `GET /archives?callerMembershipRole=owner&pageSize=…`). No back-end work was needed for this pilot.
- **Angular 22 defaults fit the plan out of the box:** standalone, zoneless, OnPush by default, `@Service()`, `httpResource`, and an `--ai-config` option that generates AI rules and the Angular CLI MCP config.
- **The old-app boundary is tiny:** one file of URL and storage-key constants (`src/app/core/legacy-app/legacy-app-contract.ts`).
- **Figma through MCP was usable.** The page is huge (about a million characters of metadata), so I had to search it for the right frames rather than read it.

## Not verified yet

A real login now works end to end: logged in locally, `/next/` shows the real account, owned archives and their profile images from stela. Clicking an archive switches the old app to it, checked by `e2e/tests/archive-switch.spec.ts` against a real local account.

- **Legacy Planning landing on its tab.** `e2e/tests/side-menu.spec.ts` clicks Public Gallery, Legacy Planning and App Files logged in and checks each reaches its old-app URL, but nothing checks that the settings dialog opens on the Legacy Planning tab.
- **Hot reload through nginx.** The websocket headers are in place, but I haven't checked that live reload works through `local.permanent.org`.
