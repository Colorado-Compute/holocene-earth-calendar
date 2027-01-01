# Integration & `.ics` Feeds Guide

## 1. Zero-Dependency ESM Library

Import directly from `src/holocene-earth.mjs` (Node 20+ or any modern browser):

```js
import {
  HEC_MONTHS,
  toHoloceneEarth,
  fromHoloceneEarth,
  formatDualDate,
  isHoloceneLeapYear,
  computeMatrixData,
  localIsoNow,
} from "./src/holocene-earth.mjs";

const today = toHoloceneEarth(localIsoNow());
console.log(today.formattedFull);

const iso = fromHoloceneEarth(11727, "Monena", 31); // "2027-04-19"
console.log(formatDualDate(iso, "holocene"));
```

Full TypeScript declarations live in [`src/holocene-earth.d.ts`](../src/holocene-earth.d.ts).

## 2. Public RFC 5545 `.ics` Feeds

Hosted via GitHub Pages (zero authentication, deterministic `DTSTAMP:20270101T000000Z`, `CRLF` line endings, `731` days covering `2026-03-20` to `2028-03-19`):

| Feed | URL | Contents |
| --- | --- | --- |
| **Dates Feed** | `https://colorado-compute.github.io/holocene-earth-calendar/feeds/holocene-earth-dates.ics` | All-day HEC v2 date and lunar day label for every day of `11,726` and leap year `11,727` |
| **Physical Forces Feed** | `https://colorado-compute.github.io/holocene-earth-calendar/feeds/holocene-physical-forces.ics` | Exact quarter Moons, NASA GSFC eclipses, USNO apsides, equinoxes/solstices, and Peak King Tides |

### Subscribing

- **Apple Calendar:** `File` -> `New Calendar Subscription...` -> paste either feed URL.
- **Google Calendar:** `Other calendars (+)` -> `From URL` -> paste either feed URL.
- **Thunderbird:** `New Calendar` -> `On the Network` -> paste either feed URL.

## 3. UI & Accessibility Integration Guidelines

- Default to **Holocene Earth** (`color-scheme: only light`, `#FFFFFF` ground, `#FAF3DD` mist, `#FFD100` glow, `#001970` ink).
- Keep **Roman Empire 2027** available behind a single toggle (`#FEEFEF` mist, `#DE565D` border, `#C3002F` heading/active pill) displaying the same physical layers.
- Roll over "today" at device-local midnight (`localIsoNow()`) while keeping leap years and cardinal dates locked to global `UTC 0°`.
- Render Geomagnetic peaks as an independent bottom bar (`inset 0 -3px 0 #0568A4`) rather than replacing Moonlight tints.
- Use strict DOM APIs (`createElement`, `appendChild`, `textContent`, `replaceChildren`) and provide `aria-label` on interactive day buttons.
