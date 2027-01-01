# Holocene Earth Calendar (`AGENTS.md`)

Instructions for coding agents working in `Colorado-Compute/holocene-earth-calendar`.

| Topic | Rule |
| --- | --- |
| Purpose | Public open-source specification, zero-dependency JS/TS library, RFC 5545 `.ics` feeds, and GitHub Pages reference app for the **Holocene Earth Calendar (HEC v2)** |
| Licensing | Code is **Apache-2.0** ([LICENSE](LICENSE)). Specification text and documentation are **CC0-1.0** ([LICENSES/CC0-1.0.txt](LICENSES/CC0-1.0.txt)) |
| Canonical math | `src/holocene-earth.mjs` is the single source of truth. `site/holocene-earth.mjs` must stay byte-identical (synced by `npm run build:feeds`) |
| Key spec rules | Pure Kepler Wave `30,31,31 \| 32,31,31 \| 30,30,30 \| 29,30,30` (`Monena 31` in UTC leap years), global `UTC` (`0 deg`), Jean Meeus Ch. 27 equinoxes and Ch. 49 lunar phases, hemisphere-neutral labels, zero 7-day weeks |
| Verification | Run `npm run build:feeds && npm test && npm run lint:dashes && node --check site/app.mjs` |
| UI constraints | Zero external CDNs in `site/`, `color-scheme: only light`, Brand Decision 157 palette, strict DOM APIs (no `innerHTML` or `eval`), accessible `aria-label` on matrix buttons |
| Privacy & secrets | Never commit personal emails, real names, API keys, or local workspace paths. Sign off commits with `git commit -s` |
| Shipping | Branch from `origin/main`, open a PR, pass CI (`ci`, `secret-scan`), obtain independent review at head SHA, and squash-merge. Never push to `main` or force-push |
| Writing | Tables and diagrams first, plain direct English, zero literal em dashes or spaced en dashes |
