# Specification (`HEC v2`)

Canonical mirror of [`docs/SPECIFICATION.md`](https://github.com/Colorado-Compute/holocene-earth-calendar/blob/main/docs/SPECIFICATION.md) (CC0-1.0).

## Core Parameters

- **Epoch:** `holoceneYear = gregEquinoxYear + 9700` (ICS/IUGS NGRIP2 Greenland ice core GSSP).
- **Meridian:** Global `UTC` (`0°` IERS Reference Meridian) for equinox civil date and leap years; devices roll over "today" at local midnight.
- **Pure Kepler Wave:** `30,31,31 | 32,31,31 | 30,30,30 | 29,30,30 = 365d` (`Monena = 31d` in leap years).
- **Accuracy (`2026 to 2125` UTC):** `84.3%` (`337/400`) exact cardinals, `76.1%` (`913/1200`) exact `30°` arc starts, max error `1d`.
- **No 7-Day Weeks:** Replaced by Meeus Ch. 49 lunar quarters (`New`, `Seed 1-8`, `First`, `Glow 1-8`, `Full`, `Wane 1-8`, `Last`, `Still 1-8`).

## Months

1. `Monena` (`30` / `31` leap, `0° to 30°`, Northward Equinox)
2. `Dimena` (`31`, `30° to 60°`)
3. `Trimena` (`31`, `60° to 90°`)
4. `Tetrena` (`32`, `90° to 120°`, North Solstice / Aphelion slowest)
5. `Pentena` (`31`, `120° to 150°`)
6. `Hexena` (`31`, `150° to 180°`)
7. `Heptena` (`30`, `180° to 210°`, Southward Equinox)
8. `Octena` (`30`, `210° to 240°`)
9. `Ennena` (`30`, `240° to 270°`)
10. `Decena` (`29`, `270° to 300°`, South Solstice / Perihelion fastest)
11. `Hendena` (`30`, `300° to 330°`)
12. `Dodena` (`30`, `330° to 360°`, always `30d`)
