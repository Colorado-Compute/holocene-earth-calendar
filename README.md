# Holocene Earth Calendar (`HEC v2`)

**A first-principles solar calendar aligned to Earth's Pure Kepler Wave, global `UTC 0°`, and real synodic lunar phases.**

Live interactive calendar & converter: **https://colorado-compute.github.io/holocene-earth-calendar/**

```mermaid
flowchart LR
  O["Global UTC 0 deg Northward Equinox\nMonena 1, 11726 (0 deg)"] --> Q1["Q1 Northward (92d / 93d leap)\nMonena 30/31 · Dimena 31 · Trimena 31"]
  Q1 --> Q2["Q2 North (94d, Aphelion)\nTetrena 32 · Pentena 31 · Hexena 31"]
  Q2 --> Q3["Q3 Southward (90d)\nHeptena 30 · Octena 30 · Ennena 30"]
  Q3 --> Q4["Q4 South (89d, Perihelion)\nDecena 29 · Hendena 30 · Dodena 30"]
  Q4 --> O
```

| Feature | Holocene Earth Calendar (`HEC v2`) | Legacy Roman Empire (`REC` / ISO 8601) |
| --- | --- | --- |
| **Epoch** | Holocene Physical Year (`+9700`, NGRIP2 GSSP) | `2026` / `2027` CE (`153 BCE` Roman shift) |
| **Year Start** | Global `UTC` (`0°`) Northward Equinox (`2026-03-20` = `Monena 1, 11726`) | January 1 (`~78d` off orbital spring) |
| **Months** | `12` fixed `30°` Pure Kepler Wave arcs (`30,31,31 \| 32,31,31 \| 30,30,30 \| 29,30,30`) | `12` uneven months (`Sep` to `Dec` off by `+2`) |
| **Week Replacement** | Live **Jean Meeus Ch. 49** lunar quarters (`New`, `Seed 1-8`, `First`, `Glow 1-8`, `Full`, `Wane 1-8`, `Last`, `Still 1-8`) | Artificial `7`-day planetary week |
| **Hemisphere Design** | Hemisphere-neutral (`Northward Equinox`, `North Solstice`, `Southward Equinox`, `South Solstice`) | Northern-centered seasonal culture |
| **100-Yr Accuracy** | `84.3%` (`337/400`) exact cardinals, `76.1%` (`913/1200`) exact `30°` arc starts | Drifts across days `20` to `22` |
| **Sample Date (`2027-01-01`)** | **`Still 2, Decena 12, 11726`** (`D288` of `365`) | `Jan 1, 2027` |

## What This Repo Provides

| Path | Contents | License |
| --- | --- | --- |
| [`src/holocene-earth.mjs`](src/holocene-earth.mjs) + [`.d.ts`](src/holocene-earth.d.ts) | Zero-dependency ESM library (`toHoloceneEarth`, `fromHoloceneEarth`, `formatDualDate`, `computeMatrixData`) | Apache-2.0 |
| [`site/`](site/) | Zero-CDN interactive GitHub Pages app (`Holocene Earth` / `Roman Empire 2027`, `Boulder` / `Null Island`, 4 physical layers) | Apache-2.0 |
| [`site/feeds/`](site/feeds/) | RFC 5545 `.ics` subscription feeds (`2026-03-20` to `2028-03-19`, `731` days) | Apache-2.0 |
| [`docs/`](docs/) | Canonical specification, physics audit, etymology, and integration guide | CC0-1.0 |
| [`docs/wiki/`](docs/wiki/) | Source mirror for the GitHub Wiki | CC0-1.0 |

## Quick Start (JavaScript / TypeScript)

```js
import { toHoloceneEarth, fromHoloceneEarth, formatDualDate } from "./src/holocene-earth.mjs";

const hec = toHoloceneEarth("2027-01-01");
console.log(hec.formattedFull); // "Still 2, Decena 12, 11726"
console.log(fromHoloceneEarth(11727, "Monena", 31)); // "2027-04-19" (UTC leap year)
console.log(formatDualDate("2027-01-01", "holocene")); // "Still 2, Decena 12, 11726 (Jan 1, 2027)"
```

## Subscribe to `.ics` Feeds

- **Dates feed (all-day HEC v2 + lunar days):** `https://colorado-compute.github.io/holocene-earth-calendar/feeds/holocene-earth-dates.ics`
- **Physical forces feed (eclipses, apsides, quarter Moons, King Tides):** `https://colorado-compute.github.io/holocene-earth-calendar/feeds/holocene-physical-forces.ics`

## Local Verification

```bash
npm run build:feeds   # Sync site/holocene-earth.mjs & regenerate deterministic .ics feeds
npm test              # 100-year continuity, 10-year round-trip, Meeus vectors, matrix, .ics checks
npm run lint:dashes   # Zero literal em dashes or spaced en dashes
npm run check:site    # Syntax check browser scripts
```

## Documentation

- [Specification (`docs/SPECIFICATION.md`)](docs/SPECIFICATION.md)
- [Physics & Astronomy (`docs/PHYSICS.md`)](docs/PHYSICS.md)
- [Etymology & Naming (`docs/ETYMOLOGY.md`)](docs/ETYMOLOGY.md)
- [Integration & `.ics` Feeds (`docs/INTEGRATION.md`)](docs/INTEGRATION.md)
- [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)

## Licensing

- **Code** (`src/`, `site/`, `tools/`, `test/`): **Apache-2.0** ([LICENSE](LICENSE))
- **Specification & Documentation** (`docs/`, `docs/wiki/`, `README.md`): **CC0-1.0** ([LICENSES/CC0-1.0.txt](LICENSES/CC0-1.0.txt))
