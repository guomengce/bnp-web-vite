# Findings

- Current project is a Vue 3 + Vite + TypeScript scaffold.
- Existing Node version is 20.13.1, so tooling should avoid packages that require Node 20.19+ unless already proven compatible.
- Source files include Vue SFCs and plain CSS, making ESLint + vue-eslint-parser and Stylelint for CSS/Vue appropriate.
- The retained app currently exposes only `/login`; authentication state already supports login/logout through local storage.
- `src/assets/logo-bg.png` is the supplied pale watermark background shared by the portal pages.
- `src/assets/logo.png` contains the full BRAEMAR PROPITIOUS PRIVILEGE logo; `src/assets/logo1.png` contains the post-login BNP Privilege logo; `src/assets/logo-red.png` is a standalone compact mark.
- The references call for a white portal with oxblood branding, a prominent logo header, pale watermark, compact login form, home balance summary, and six service actions.
- The home service tiles are currently non-navigating buttons; protected module routes can reuse the same header and `portal-surface` background treatment.
- The supplied `imgs` mapping is `award` = Trust, `service` = Services, `card` = Credit Card, `change` = Asset, `record` = Records, and `set` = Settings; `inver` is an extra investment asset.
- New references define five materially different post-login workflows, so assets/services/credit-card/records/settings should no longer share the generic module body; only the branded authenticated frame is common.
- Existing portal styling is currently consolidated in `src/styles/main.css`; it should be decomposed before adding the five detailed pages.
