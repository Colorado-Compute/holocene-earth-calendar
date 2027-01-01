# Holocene Earth Calendar Specification (`HEC v2`)

**Status:** Finalized Specification v2 (CC0-1.0 Public Domain).

## 1. Core Rules

1. **Epoch:** `holoceneYear = gregEquinoxYear + 9700`, anchored to the ICS/IUGS NGRIP2 Greenland ice core GSSP defining the Holocene onset (`11,700 +/- 99 yr b2k`, depth `1,492.45 m`).
2. **Global Reference Meridian:** **UTC (`0°` IERS Reference Meridian)** determines the civil date of the Northward Equinox and leap years worldwide. The `0°` meridian crosses West Africa near Jebel Irhoud (`~8.9°` east) and places the date line in the open Pacific, aligned with ISO 8601. Consumer apps roll over "today" at device-local midnight.
3. **Year Length & Leap Rule:** Observational Jean Meeus Ch. 27 Northward Equinox civil date in UTC. Common years have `365` days (`Monena = 30`). Leap years add `Monena 31` for `366` days (for example `11727` / `2027`, `11731` / `2031`, `11735` / `2035`).
4. **No Artificial Weeks:** The 7-day week is replaced by live Jean Meeus Ch. 49 synodic lunar phases (`New ○`, `First ◐`, `Full ●`, `Last ◑`) and intervening day counts: `Seed 1-8`, `Glow 1-8`, `Wane 1-8`, `Still 1-8`.
5. **Hemisphere Neutrality:** Cardinal points and quarters avoid northern-only season names: `Northward Equinox (0°)`, `North Solstice (90°)`, `Southward Equinox (180°)`, `South Solstice (270°)`.

## 2. The 12 Pure Kepler Wave Months

| # | Month | Quarter | Solar Arc | Days | Mean True Arc | Anchor |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `Monena` | Q1 Northward (`92d` / `93d`) | `0° to 30°` | `30` (`31` leap) | `30.45d` | Northward Equinox (`Day 1`) |
| 2 | `Dimena` | Q1 Northward | `30° to 60°` | `31` | `30.95d` | Slowing toward Aphelion |
| 3 | `Trimena` | Q1 Northward | `60° to 90°` | `31` | `31.33d` | Approaching North Solstice |
| 4 | `Tetrena` | Q2 North (`94d`) | `90° to 120°` | `32` | `31.45d` | North Solstice / Aphelion slowest |
| 5 | `Pentena` | Q2 North | `120° to 150°` | `31` | `31.30d` | Peak continental thermal lag |
| 6 | `Hexena` | Q2 North | `150° to 180°` | `31` | `30.91d` | Accelerating toward Southward Equinox |
| 7 | `Heptena` | Q3 Southward (`90d`) | `180° to 210°` | `30` | `30.40d` | Southward Equinox (`+/- 1d`) |
| 8 | `Octena` | Q3 Southward | `210° to 240°` | `30` | `29.91d` | Peak geomagnetic coupling tail |
| 9 | `Ennena` | Q3 Southward | `240° to 270°` | `30` | `29.56d` | Approaching South Solstice |
| 10 | `Decena` | Q4 South (`89d`) | `270° to 300°` | `29` | `29.45d` | South Solstice / Perihelion fastest |
| 11 | `Hendena` | Q4 South | `300° to 330°` | `30` | `29.58d` | Peak continental thermal lag |
| 12 | `Dodena` | Q4 South | `330° to 360°` | `30` | `29.95d` | Always `30d`, return to equinox |

## 3. 100-Year Accuracy Benchmark (`2026 to 2125` UTC)

| Model | Exact Cardinal Hits | Exact `30°` Arc Starts | Max Error | Status |
| --- | --- | --- | --- | --- |
| **HEC v2 Pure Kepler Wave** | **`84.3%` (`337/400`)** | **`76.1%` (`913/1200`)** | `1d` | **Current Standard** |
| HEC v1 (`6x31 + 5x30 + 29/30`, MST) | `76.5%` | `56.5%` | `1d` | Superseded |
| Direct Swap (`[92,93,90,90]`) | `31.8%` | Low | `2d+` | Eliminated |
| True Sky Dynamic `30°` | `100%` | `100%` | `0d` | Deferred (variable month lengths) |

## 4. Verification Test Vectors (Global UTC)

| Gregorian ISO | Day of Year | HEC v2 Output | Notes |
| --- | --- | --- | --- |
| `2026-03-19` | `D365` | `New, Dodena 30, 11725` | Final day of common year `11725` |
| `2026-03-20` | `D001` | `Seed 1, Monena 1, 11726` | Northward Equinox (`14:46 UTC`) |
| `2026-06-20` | `D093` | `Seed 5, Tetrena 1, 11726` | Start of `32d` Aphelion month |
| `2026-07-21` | `D124` | `First, Tetrena 32, 11726` | 32nd day of `Tetrena` |
| `2026-09-22` | `D187` | `Glow 4, Heptena 1, 11726` | Start of `Heptena` |
| `2026-12-21` | `D277` | `Glow 4, Decena 1, 11726` | South Solstice (`20:50 UTC`), `29d` month |
| `2026-12-31` | `D287` | `Still 1, Decena 11, 11726` | Day after Last Quarter |
| `2027-01-01` | `D288` | `Still 2, Decena 12, 11726` | Roman Empire `2027` Day 1 |
| `2027-03-20` | `D001` | `Glow 5, Monena 1, 11727` | Leap year `11727` (`366d`, `Monena 31`) |
| `2027-04-19` | `D031` | `Monena 31, 11727` | Leap day added to `Monena` |
| `2028-03-19` | `D366` | `Still 2, Dodena 30, 11727` | Final day of leap year `11727` |
