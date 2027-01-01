# Contributing

Thank you for helping improve the **Holocene Earth Calendar (HEC v2)**.

## Licensing

- Code contributions (`src/`, `site/`, `tools/`, `test/`) are licensed under **Apache-2.0** ([LICENSE](LICENSE)).
- Specification and documentation contributions (`docs/`, `docs/wiki/`, `README.md`) are dedicated to the public domain under **CC0-1.0** ([LICENSES/CC0-1.0.txt](LICENSES/CC0-1.0.txt)).
- Sign off every commit with Developer Certificate of Origin (`git commit -s`).

## Local Workflow

| Step | Command |
| --- | --- |
| Regenerate `.ics` feeds and sync `site/holocene-earth.mjs` | `npm run build:feeds` |
| Run unit and vector tests | `npm test` |
| Check zero literal em/en dashes | `npm run lint:dashes` |
| Syntax-check browser app | `node --check site/app.mjs` |

## Pull Request Checklist

1. Branch from `origin/main` (never push directly to `main`).
2. Keep `src/holocene-earth.mjs` zero-dependency and browser-compatible.
3. Run `npm run build:feeds` whenever changing calendar math so `site/holocene-earth.mjs` and `site/feeds/*.ics` stay current.
4. Keep `site/` free of external CDNs, `innerHTML`, and `eval`, and preserve `color-scheme: only light`.
5. Keep prose plain and direct with zero literal em dashes or spaced en dashes.
6. Do not include personal email addresses, credentials, or local machine paths in tracked files.
