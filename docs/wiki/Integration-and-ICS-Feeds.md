# Integration and ICS Feeds

Canonical mirror of [`docs/INTEGRATION.md`](https://github.com/Colorado-Compute/holocene-earth-calendar/blob/main/docs/INTEGRATION.md) (CC0-1.0).

## RFC 5545 Subscription URLs

- **Dates feed:** `https://colorado-compute.github.io/holocene-earth-calendar/feeds/holocene-earth-dates.ics`
- **Physical forces feed:** `https://colorado-compute.github.io/holocene-earth-calendar/feeds/holocene-physical-forces.ics`

Both feeds cover `2026-03-20` through `2028-03-19` (`731` days, including UTC leap year `11,727`) with `CRLF` endings and deterministic `DTSTAMP:20270101T000000Z`.

## Library Usage

```js
import { toHoloceneEarth, fromHoloceneEarth } from "./src/holocene-earth.mjs";

console.log(toHoloceneEarth("2027-01-01").formattedFull); // Still 2, Decena 12, 11726
console.log(fromHoloceneEarth(11727, "Monena", 31));      // 2027-04-19
```
