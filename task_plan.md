# Task Plan

## Goal

Implement the BNP Privilege Trust login, authenticated home, and fully designed member service pages with shared responsive layout components.

## Phases

- [x] Inspect current project structure and dependency baseline.
- [x] Add lint/format/commit dependencies and package scripts.
- [x] Create configuration files for ESLint, Prettier, Stylelint, lint-staged, and commitlint.
- [x] Verify scripts and fix any config/version issues.
- [x] Summarize setup and usage.
- [x] Add path aliases, environment variable conventions, build modes, type-check scripts, and CI scripts.
- [x] Establish baseline source directory architecture and module boundaries.
- [x] Build the minimal runnable admin shell with login, layout, routing, request layer, state, and theme.
- [x] Inspect retained login/router baseline and available visual assets.
- [x] Create shared branded header/mark and responsive portal surface.
- [x] Rebuild login page and add protected home page with session navigation.
- [x] Connect each home service tile to an authenticated module route.
- [x] Build reusable responsive content for the six member modules.
- [x] Extract shared authenticated page shell and breadcrumb behavior.
- [x] Implement dedicated asset, services, credit card, records, and settings pages from references.
- [x] Add responsive treatments for side navigation, summary panels, and records data.
- [x] Verify new component/page styles, type checking, and production build; rendered screenshot validation remains blocked by local preview permission.

## Decisions

- Use Stylelint for CSS rules because the scaffold has plain CSS and Vue SFC styles.
- Keep Vite 6 compatibility with current Node 20.13.1.
- Initialize Git so Husky hooks can be activated immediately.
- Use the newly supplied image assets: BRAEMAR logo on login, BNP Privilege logo after login, and `logo-bg.png` as both pages' background texture.
- Keep the existing mock authentication store; the login success route becomes the portal home.
- Use a shared module page driven by route configuration so six service areas stay visually consistent while remaining distinct entry points.
- Replace generic module rendering for the five supplied designs with dedicated pages inside a reusable authenticated shell; retain the trust placeholder until a trust design is supplied.
- Keep `main.css` global-only and colocate each route's visual rules in its own file under `src/styles/pages`; shared header/shell rules live under `src/styles/components`.

## Errors Encountered

| Error                                                         | Attempt                             | Resolution                                                 |
| ------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------- |
| Latest lint packages require Node 20.19+ or Node 22+          | Installed unpinned dev dependencies | Pin tooling to compatible stable versions for Node 20.13.1 |
| Stylelint and Prettier found scaffold formatting/style issues | Ran initial verification            | Run automatic fixers and re-check                          |
| Stylelint rejected common font keyword casing                 | Moved CSS into `src/styles`         | Added explicit allowed keywords in Stylelint config        |
| Initial page-removal verification could not run without dependencies | Tried build after cleanup | `node_modules` is now present; run fresh verification after new UI implementation |
| Sandbox denied reads within installed icon declarations | Inspected Element Plus icon exports | Used documented installed icon component names and validate through type checking |
| Type check exposed old unused/type-safety errors in retained shared components | Ran `npm run check` after new pages | Apply minimal type fixes alongside the new page import correction |
| ESLint exposed explicit `any` and unused forced-theme parameter | Re-ran `npm run check` | Replace table `any` with indexed records and consume the supported light theme value |
| Starting the Vite server in the sandbox failed during process setup | Attempted local preview startup | Start the development server with approved external execution for visual testing |
| Local in-app preview navigation was not permitted in this session | Tried visual verification at the running preview URL | Leave code ready and report that rendered desktop/mobile screenshot verification is pending |
| Full check reaches Stylelint failures in legacy tokens/table CSS plus new CSS conventions | Ran `npm run check` after module/image wiring | Correct new `main.css` conventions; keep unrelated legacy stylesheet cleanup outside the requested module work |
| Stylelint still fails only in retained `tokens.css` and `DataTable.vue` | Re-ran Stylelint after cleaning portal styles | Document as pre-existing cleanup; production build passes for delivered portal routes |
| Service tab content map needed a typed key union | Ran build after dedicated page split | Type the fixed tab list as a union and use it for the content record and active tab |
| External SFC style source resolved outside the workspace in the current environment | Runtime attempted to open `D:\styles\components\member-page-shell.css` | Keep separate CSS files and import them through the configured `@/styles` alias from their owning Vue components |
