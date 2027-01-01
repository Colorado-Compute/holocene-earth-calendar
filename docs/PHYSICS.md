# Physics, Astronomy & Reference Data (`HEC v2`)

Every physical layer shown on the Holocene Earth Calendar and its Roman Empire `2027` compatibility view is computed from published astronomical algorithms and agency catalogs.

## 1. The Five Physical Forces

| Force | Model / Source | Implementation Detail |
| --- | --- | --- |
| **Light (`~400,000x` Moon)** | Solar declination + Jean Meeus Ch. 49 lunar phases (`<= 2 min` vs USNO) | Exact quarter instants (`○ New`, `◐ First`, `● Full`, `◑ Last`); daylight length computed from observer latitude (`Boulder` `40.0°N` or `Null Island` `0.0°N`) |
| **Moonlight Wave** | Casiraghi et al. (2021) *Science Advances* | Exact `5`-night window `[Full-4 .. Full]` ending on every Full Moon (`62d` in `HEC 11,726`, `60d` in `REC 2027`) |
| **Temperature Lag** | Continental lag / equatorial semi-annual sea temp wave | Mid-latitude `~+35d` warm / `~+33d` cool lag (`Boulder`); `~25.6°C to 28.8°C` semi-annual wave (`Null Island`) |
| **Gravity & Tides** | Quadrupole tidal superposition (`M/r^3`) | Moon `1.000x` (`27.55455d` anomalistic cycle) + Sun `0.460x`; peaks flagged at `>= 1.56x`. Planetary tides audited as sub-micron (`Venus 5.29e-5x`, `Jupiter 5.92e-6x`, `Saturn 2.11e-7x`) |
| **Geomagnetic / Solar Wind** | Russell & McPherron (1973) + `27.275d` Carrington rotation | Equinox reconnection peaks where `cos^2(lambda) >= 0.80` (`+/- 26.6°`, `108d` in `HEC 11,726`). Rendered as an independent bottom `#0568A4` bar so `0` cells are hidden |

## 2. Verified `2026 to 2027` Catalog Events (NASA GSFC & USNO)

| UTC Date | Event | Source Detail |
| --- | --- | --- |
| `2026-01-03` | Solar Perihelion | `0.9833 AU`, `17:15 UTC` (USNO) |
| `2026-02-17` | Annular Solar Eclipse | `96%` (NASA GSFC) |
| `2026-03-03` | Total Lunar Eclipse | NASA GSFC |
| `2026-03-20` | Northward Equinox (`0°`) | `14:46 UTC`, `HEC 11726` Day 1 |
| `2026-06-21` | North Solstice (`90°`) | `08:24 UTC` |
| `2026-07-06` | Solar Aphelion | `1.0167 AU`, `17:30 UTC` (USNO) |
| `2026-08-12` | Total Solar Eclipse | NASA GSFC |
| `2026-08-28` | Partial Lunar Eclipse | `93%` (`mag 0.9319`, NASA GSFC) |
| `2026-09-23` | Southward Equinox (`180°`) | `00:05 UTC` |
| `2026-12-21` | South Solstice (`270°`) | `20:50 UTC`, Sgr A* ecliptic axis |
| `2027-01-03` | Solar Perihelion | `0.9833 AU`, `02:33 UTC` (USNO) |
| `2027-02-06` | Annular Solar Eclipse | `93%` (`mag 0.92811`, NASA GSFC) |
| `2027-02-20` | Penumbral Lunar Eclipse | NASA GSFC |
| `2027-03-20` | Northward Equinox (`0°`) | `20:25 UTC`, `HEC 11727` Day 1 (leap year) |
| `2027-06-21` | North Solstice (`90°`) | Meeus Ch. 27 |
| `2027-07-05` | Solar Aphelion | `1.0167 AU`, `05:06 UTC` (USNO) |
| `2027-07-18` | Penumbral Lunar Eclipse | Graze (NASA GSFC) |
| `2027-08-02` | Total Solar Eclipse | `6m 23s` totality (NASA GSFC) |
| `2027-08-17` | Penumbral Lunar Eclipse | NASA GSFC |
| `2027-09-23` | Southward Equinox (`180°`) | Meeus Ch. 27 |
| `2027-12-22` | South Solstice (`270°`) | Sgr A* ecliptic axis |

## 3. Reference Locations

- **`Boulder` (`40.0°N, 105.3°W`):** Mid-latitude continental reference showing clear seasonal daylight and thermal lag contrast.
- **`Null Island` (`0.0°N, 0.0°E`):** Intersection of the equator and IERS prime meridian, site of the real NOAA PIRATA moored weather buoy officially named **Station 13010 (Soul)**. Daylight holds near `12h 07m` year-round with a `90.0°` equinox zenith.

## 4. Deep-Time & Origin Context

- Earth: `4.543 Gyr`. Solar System CAIs: `4.567 Gyr`. Universe: `13.787 +/- 0.020 Gyr` (Planck 2018).
- Galactic Center (`Sgr A*`): within `2.77°` ecliptic longitude of `2026` South Solstice (`3.15°` J2000; `6.25°` 3D separation at `b = -5.61°`).
- Pan-African human origins context: Jebel Irhoud (`31.9°N, 8.9°W`, ~`315 ka`), East African Rift (`35°E to 40°E`, ~`233 ka`), Göbekli Tepe (`37.2°N, 38.9°E`, ~`9600 BCE`).
