# Architecture

This project uses a feature-oriented structure. Put files close to the feature that owns them, and only move code to `shared` when more than one feature needs it.

## Source Layout

```txt
src/
  app/        app shell, app-level providers, global wiring
  assets/     static images and media imported by the app
  config/     environment and runtime configuration
  layouts/    reserved for future complex public-facing page frames
  modules/    business domains such as auth, users, orders
  pages/      route-level pages
  services/   API clients and external service adapters
  shared/     reusable UI, composables, constants, helpers
  stores/     global state stores
  styles/     global styles and design tokens
  types/      app-wide TypeScript types
```

## Boundaries

- `app` can import from every layer because it wires the application together.
- Future `layouts` compose page frames and may import from `stores`, `config`, and `shared`.
- `pages` can import from `modules`, `shared`, `services`, `config`, `stores`, and `types`.
- `modules/<name>` owns one business domain. Other modules should import only from that module's public `index.ts`.
- `shared` must not import from `pages` or `modules`.
- `services` must not import Vue components or pages.
- `stores` may import services, but services should avoid importing stores unless they need auth headers or app-wide request context.
- `config` and `types` should stay framework-light and reusable.

## Import Style

Prefer aliases over long relative paths.

```ts
import HomePage from '@pages/home/HomePage.vue'
import { appEnv } from '@config/env'
```
