# modules

Business domains live here.

Each module should own its own components, pages, services, types, and helpers when they are specific to that domain.

Recommended shape:

```txt
modules/
  auth/
    api/
    components/
    composables/
    types.ts
    index.ts
```

Other folders should import from a module's `index.ts`, not from its internal files.
