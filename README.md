# bnp-web-next

Vue 3 + Vite + TypeScript frontend project.

## Scripts

```bash
npm run dev
npm run build
npm run build:test
npm run build:prod
npm run check
npm run ci
```

Local dev server runs on `http://127.0.0.1:5400/` by default. Preview runs on `http://127.0.0.1:4174/`.

## Path Alias

Use `@` to import files from `src`.

```ts
import HelloWorld from '@/components/HelloWorld.vue'
```

The project also provides more specific aliases for module boundaries:

- `@app`: app shell
- `@config`: runtime config
- `@layouts`: page frames
- `@modules`: business modules
- `@pages`: route-level pages
- `@services`: API and external service adapters
- `@shared`: reusable UI, composables, constants, and helpers
- `@stores`: global state
- `@styles`: global styles
- `@types`: app-wide TypeScript types

See `ARCHITECTURE.md` for the directory rules.

## Application Shell

The project currently provides the member-facing portal shell:

- login page
- authenticated account home page
- responsive branded header and portal navigation
- global session state
- theme state
- HTTP request helper

The router and stores are implemented with Vue's built-in APIs to avoid extra dependencies at this stage.

## Environment Variables

Only variables prefixed with `VITE_` are exposed to browser code.

- `.env`: shared defaults
- `.env.development`: local development mode
- `.env.test`: test build mode
- `.env.production`: production build mode
- `.env.example`: safe template for new environments

Typed variables are declared in `src/vite-env.d.ts`.

## Checks

`npm run check` runs type checking, ESLint, Stylelint, and Prettier checks. The GitHub Actions workflow uses the same checks before building.
