// Holocene Earth Calendar (HEC v2) canonical zero-dependency library.
// Pure Kepler Wave solar calendar, global UTC (0 deg IERS Reference Meridian),
// hemisphere-neutral labels, Jean Meeus Ch. 27 equinoxes and Ch. 49 lunar phases.
//
// Code License: Apache-2.0
// Specification License: CC0-1.0

export const DAY_MS = 86_400_000;
const DEG = Math.PI / 180;

/** @type {ReadonlyArray<{ name: string; quarter: number; quarterName: string; baseDays: number; arcDeg: number; meanArcDays: number; note: string }>} */
export const HEC_MONTHS = Object.freeze([
  Object.freeze({ name: "Monena", quarter: 1, quarterName: "Q1 Northward", baseDays: 30, arcDeg: 0, meanArcDays: 30.45, note: "Northward Equinox locks Monena 1 at 0 deg (31d in UTC leap years)." }),
  Object.freeze({ name: "Dimena", quarter: 1, quarterName: "Q1 Northward", baseDays: 31, arcDeg: 30, meanArcDays: 30.95, note: "Slowing toward Aphelion across 30 to 60 deg." }),
  Object.freeze({ name: "Trimena", quarter: 1, quarterName: "Q1 Northward", baseDays: 31, arcDeg: 60, meanArcDays: 31.33, note: "Approaching North Solstice." }),
  Object.freeze({ name: "Tetrena", quarter: 2, quarterName: "Q2 North", baseDays: 32, arcDeg: 90, meanArcDays: 31.45, note: "North Solstice opens Tetrena (32d slowest Aphelion arc; +/- 1d across cycle)." }),
  Object.freeze({ name: "Pentena", quarter: 2, quarterName: "Q2 North", baseDays: 31, arcDeg: 120, meanArcDays: 31.30, note: "Peak continental thermal lag (~+35d after solstice)." }),
  Object.freeze({ name: "Hexena", quarter: 2, quarterName: "Q2 North", baseDays: 31, arcDeg: 150, meanArcDays: 30.91, note: "Accelerating toward Southward Equinox." }),
  Object.freeze({ name: "Heptena", quarter: 3, quarterName: "Q3 Southward", baseDays: 30, arcDeg: 180, meanArcDays: 30.40, note: "Southward Equinox opens Heptena (+/- 1d across cycle)." }),
  Object.freeze({ name: "Octena", quarter: 3, quarterName: "Q3 Southward", baseDays: 30, arcDeg: 210, meanArcDays: 29.91, note: "Peak geomagnetic equinox coupling tail." }),
  Object.freeze({ name: "Ennena", quarter: 3, quarterName: "Q3 Southward", baseDays: 30, arcDeg: 240, meanArcDays: 29.56, note: "Approaching South Solstice." }),
  Object.freeze({ name: "Decena", quarter: 4, quarterName: "Q4 South", baseDays: 29, arcDeg: 270, meanArcDays: 29.45, note: "South Solstice opens Decena (29d fastest Perihelion arc, Sgr A* axis; +/- 1d)." }),
  Object.freeze({ name: "Hendena", quarter: 4, quarterName: "Q4 South", baseDays: 30, arcDeg: 300, meanArcDays: 29.58, note: "Peak continental thermal lag (~+33d after solstice)." }),
  Object.freeze({ name: "Dodena", quarter: 4, quarterName: "Q4 South", baseDays: 30, arcDeg: 330, meanArcDays: 29.95, note: "Final 30d arc before the next Northward Equinox." }),
]);

export const REFERENCE_LOCATIONS = Object.freeze({
  boulder: Object.freeze({
    id: "boulder",
    name: "Boulder",
    latitudeDeg: 40.0,
    longitudeDeg: -105.3,
    label: "Boulder (40.0 deg N, 105.3 deg W)",
  }),
  null: Object.freeze({
    id: "null",
    name: "Null Island",
    latitudeDeg: 0.0,
    longitudeDeg: 0.0,
    label: "Null Island (0.0 deg N, 0.0 deg E, NOAA Station 13010 Soul)",
  }),
});

const ROMAN_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const EQUINOX_TERMS = [
  [485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186],
  [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443],
  [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513],
  [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226],
  [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417],
  [18, 155.12, 67555.328], [17, 288.79, 4562.452], [16, 198.04, 62894.029],
  [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756],
  [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074],
];

const PHASE_META = [
  { kind: "New", glyph: "○", prefix: "Seed" },
  { kind: "First", glyph: "◐", prefix: "Glow" },
  { kind: "Full", glyph: "●", prefix: "Wane" },
  { kind: "Last", glyph: "◑", prefix: "Still" },
];

const MATRIX_PERI_SOL_MS = Date.UTC(2026, 0, 3, 17, 15, 0);
const MATRIX_PERIGEE_MS = Date.UTC(2026, 11, 24, 8, 31, 0);
const MATRIX_ANCHOR_MS = Date.UTC(2026, 2, 20, 0, 0, 0);
const MATRIX_ANOM_YR = 365.2596364;
const MATRIX_ANOM_MO = 27.55455;
const MATRIX_ECC_S = 0.0167086;
const MATRIX_ECC_M = 0.0549;
const MATRIX_OMEGA_BAR_DEG = 283.3386;
const MATRIX_OBLIQ_RAD = 23.4393 * DEG;
const MATRIX_CARRINGTON = 27.275;

/** Verified NASA GSFC eclipses, USNO apsides, and cardinal anchors (2026-2027). */
export const BASE_MILESTONES = new Map([
  ["2026-01-03", "Solar Perihelion (0.9833 AU, 17:15 UTC)"],
  ["2026-02-17", "Annular Solar Eclipse (96%)"],
  ["2026-03-03", "Total Lunar Eclipse"],
  ["2026-03-20", "Northward Equinox (0 deg) · Peak Geo"],
  ["2026-06-21", "North Solstice (90 deg)"],
  ["2026-07-06", "Solar Aphelion (1.0167 AU, 17:30 UTC)"],
  ["2026-08-12", "Total Solar Eclipse"],
  ["2026-08-28", "Partial Lunar Eclipse (93%, mag 0.9319)"],
  ["2026-09-23", "Southward Equinox (180 deg) · Peak Geo"],
  ["2026-12-21", "South Solstice (270 deg) · Sgr A* Axis"],
  ["2027-01-03", "Solar Perihelion (0.9833 AU, 02:33 UTC)"],
  ["2027-02-06", "Annular Solar Eclipse (93%, mag 0.92811)"],
  ["2027-02-20", "Penumbral Lunar Eclipse"],
  ["2027-03-20", "Northward Equinox (0 deg) · Peak Geo"],
  ["2027-06-21", "North Solstice (90 deg)"],
  ["2027-07-05", "Solar Aphelion (1.0167 AU, 05:06 UTC)"],
  ["2027-07-18", "Penumbral Lunar Eclipse (Graze)"],
  ["2027-08-02", "Total Solar Eclipse (6m 23s)"],
  ["2027-08-17", "Penumbral Lunar Eclipse"],
  ["2027-09-23", "Southward Equinox (180 deg) · Peak Geo"],
  ["2027-12-22", "South Solstice (270 deg) · Sgr A* Axis"],
]);

const ROMAN_2027_MONTHS = [
  { name: "Jan", days: 31, m: 0 },
  { name: "Feb", days: 28, m: 1 },
  { name: "Mar", days: 31, m: 2 },
  { name: "Apr", days: 30, m: 3 },
  { name: "May", days: 31, m: 4 },
  { name: "Jun", days: 30, m: 5 },
  { name: "Jul", days: 31, m: 6 },
  { name: "Aug", days: 31, m: 7 },
  { name: "Sep", days: 30, m: 8 },
  { name: "Oct", days: 31, m: 9 },
  { name: "Nov", days: 30, m: 10 },
  { name: "Dec", days: 31, m: 11 },
];

const HEC_COLORS = [
  "#0568A4", "#0568A4", "#0568A4",
  "#9E8107", "#9E8107", "#9E8107",
  "#C86A1B", "#C86A1B", "#C86A1B",
  "#001970", "#001970", "#001970",
];

function parseUtcDate(isoDate) {
  if (typeof isoDate !== "string") {
    throw new Error(`Invalid ISO date: ${String(isoDate)}`);
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!m) throw new Error(`Invalid ISO date: ${isoDate}`);
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(0);
  dt.setUTCFullYear(y, mo, d);
  dt.setUTCHours(0, 0, 0, 0);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) {
    throw new Error(`Calendar date out of range: ${isoDate}`);
  }
  return dt;
}

/** Formats a UTC millisecond timestamp as YYYY-MM-DD. */
export function isoFromUtcMs(utcMs) {
  return new Date(utcMs).toISOString().slice(0, 10);
}

function isoFromIdx(idx) {
  return isoFromUtcMs(idx * DAY_MS);
}

function idxFromIso(iso) {
  return Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY_MS);
}

/** Computes Jean Meeus Ch. 27 Northward Equinox exact UTC instant in milliseconds. */
export function northwardEquinoxUtcMs(gregYear) {
  const y = (gregYear - 2000) / 1000;
  const jde0 = 2451623.80984 + 365242.37404 * y + 0.05169 * y * y - 0.00411 * y * y * y - 0.00057 * y * y * y * y;
  const T = (jde0 - 2451545.0) / 36525.0;
  const W = 35999.373 * T - 2.47;
  const dL = 1 + 0.0334 * Math.cos(W * DEG) + 0.0007 * Math.cos(2 * W * DEG);
  let S = 0;
  for (const [A, B, C] of EQUINOX_TERMS) S += A * Math.cos((B + C * T) * DEG);
  const jdUtc = jde0 + (0.00001 * S) / dL - 69 / 86400;
  return (jdUtc - 2440587.5) * DAY_MS;
}

/** Returns UTC midnight timestamp of the Northward Equinox civil date for a Gregorian year. */
export function northwardEquinoxUtcMidnight(gregYear) {
  return Math.floor(northwardEquinoxUtcMs(gregYear) / DAY_MS) * DAY_MS;
}

/** Returns the length in days (365 or 366) of a Holocene Earth Calendar year. */
export function holoceneYearLength(holoceneYear) {
  if (!Number.isInteger(holoceneYear)) {
    throw new Error(`Invalid Holocene year: ${String(holoceneYear)}`);
  }
  const eqYear = holoceneYear - 9700;
  const start = northwardEquinoxUtcMidnight(eqYear);
  const next = northwardEquinoxUtcMidnight(eqYear + 1);
  return Math.round((next - start) / DAY_MS);
}

/** Returns true if the Holocene Earth Calendar year has 366 days (Monena 31). */
export function isHoloceneLeapYear(holoceneYear) {
  return holoceneYearLength(holoceneYear) >= 366;
}

/** Computes exact Jean Meeus Ch. 49 lunar phase UTC timestamp in milliseconds. */
export function lunarPhaseExactUtcMs(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;
  const jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.000000150 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = (2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3) * DEG;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * DEG;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * DEG;
  const O = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * DEG;
  const q = Math.round(((((k % 1) + 1) % 1) * 4)) % 4;
  let corr = 0;
  if (q === 0 || q === 2) {
    const c1 = q === 0 ? -0.40720 : -0.40614;
    const c2 = q === 0 ? 0.17241 : 0.17302;
    const c3 = q === 0 ? 0.01608 : 0.01614;
    const c4 = q === 0 ? 0.01039 : 0.01043;
    const c5 = q === 0 ? 0.00739 : 0.00734;
    const c6 = q === 0 ? -0.00514 : -0.00515;
    const c7 = q === 0 ? 0.00208 : 0.00209;
    corr = c1 * Math.sin(Mp) + c2 * E * Math.sin(M) + c3 * Math.sin(2 * Mp) + c4 * Math.sin(2 * F)
      + c5 * E * Math.sin(Mp - M) + c6 * E * Math.sin(Mp + M) + c7 * E * E * Math.sin(2 * M)
      - 0.00111 * Math.sin(Mp - 2 * F) - 0.00057 * Math.sin(Mp + 2 * F) + 0.00056 * E * Math.sin(2 * Mp + M)
      - 0.00042 * Math.sin(3 * Mp) + 0.00042 * E * Math.sin(M + 2 * F) + 0.00038 * E * Math.sin(M - 2 * F)
      - 0.00024 * E * Math.sin(2 * Mp - M) - 0.00017 * Math.sin(O);
  } else {
    corr = -0.62801 * Math.sin(Mp) + 0.17172 * E * Math.sin(M) - 0.01183 * E * Math.sin(Mp + M) + 0.00862 * Math.sin(2 * Mp)
      + 0.00804 * Math.sin(2 * F) + 0.00454 * E * Math.sin(Mp - M) + 0.00204 * E * E * Math.sin(2 * M)
      - 0.00180 * Math.sin(Mp - 2 * F) - 0.00070 * Math.sin(Mp + 2 * F) - 0.00040 * Math.sin(3 * Mp)
      - 0.00034 * E * Math.sin(2 * Mp - M) + 0.00032 * E * Math.sin(M + 2 * F) + 0.00032 * E * Math.sin(M - 2 * F)
      - 0.00028 * E * E * Math.sin(Mp + 2 * M) + 0.00027 * E * Math.sin(2 * Mp + M) - 0.00017 * Math.sin(O);
    const W = 0.00306 - 0.00038 * E * Math.cos(M) + 0.00026 * Math.cos(Mp) - 0.00002 * Math.cos(Mp - M)
      + 0.00002 * Math.cos(Mp + M) + 0.00002 * Math.cos(2 * F);
    corr += q === 1 ? W : -W;
  }
  return (jde + corr - 69 / 86400 - 2440587.5) * DAY_MS;
}

function lunarPhaseUtcDayMs(k) {
  return Math.floor(lunarPhaseExactUtcMs(k) / DAY_MS) * DAY_MS;
}

/** Converts any Gregorian YYYY-MM-DD date to the locked Holocene Earth Calendar v2 (Global UTC). */
export function toHoloceneEarth(isoDate) {
  const target = parseUtcDate(isoDate);
  const targetMs = target.getTime();
  const gYear = target.getUTCFullYear();
  let eqYear = gYear;
  let eqStart = northwardEquinoxUtcMidnight(eqYear);
  if (targetMs < eqStart) {
    eqYear = gYear - 1;
    eqStart = northwardEquinoxUtcMidnight(eqYear);
  }
  const nextEqStart = northwardEquinoxUtcMidnight(eqYear + 1);
  const yearLength = Math.round((nextEqStart - eqStart) / DAY_MS);
  const doy = Math.round((targetMs - eqStart) / DAY_MS) + 1;
  const holoceneYear = eqYear + 9700;

  let rem = doy;
  let mIdx = 0;
  let mLen = 30;
  for (let i = 0; i < HEC_MONTHS.length; i++) {
    const len = i === 0 ? (yearLength >= 366 ? 31 : 30) : HEC_MONTHS[i].baseDays;
    if (rem <= len) {
      mIdx = i;
      mLen = len;
      break;
    }
    rem -= len;
  }
  const meta = HEC_MONTHS[mIdx];
  const dayInMonth = rem;
  const solarArcDeg = Number((meta.arcDeg + ((dayInMonth - 1) / mLen) * 30).toFixed(1));

  const approxK = (targetMs / DAY_MS + 2440587.5 - 2451550.09766) / 29.530588861;
  const startStep = Math.floor(approxK * 4) - 2;
  let bestStep = startStep;
  let bestMs = lunarPhaseUtcDayMs(startStep / 4);
  for (let step = startStep + 1; step <= startStep + 6; step++) {
    const pMs = lunarPhaseUtcDayMs(step / 4);
    if (pMs <= targetMs && pMs >= bestMs) {
      bestMs = pMs;
      bestStep = step;
    }
  }
  const qIdx = ((bestStep % 4) + 4) % 4;
  const phase = PHASE_META[qIdx];
  const offset = Math.round((targetMs - bestMs) / DAY_MS);
  const lunarDayLabel = offset === 0 ? phase.kind : `${phase.prefix} ${offset}`;
  const romanLabel = `${ROMAN_SHORT[target.getUTCMonth()]} ${target.getUTCDate()}, ${gYear}`;

  return {
    isoDate,
    holoceneYear,
    dayOfYear: doy,
    yearLength,
    quarter: meta.quarter,
    quarterName: meta.quarterName,
    monthIndex: mIdx + 1,
    monthName: meta.name,
    monthLength: mLen,
    dayInMonth,
    solarArcDeg,
    lunarDayLabel,
    lunarPhaseKind: phase.kind,
    lunarGlyph: phase.glyph,
    lunarOffsetDays: offset,
    formattedFull: `${lunarDayLabel}, ${meta.name} ${dayInMonth}, ${holoceneYear}`,
    formattedCompact: `${meta.name} ${dayInMonth}, ${holoceneYear}`,
    romanLabel,
    isCardinal: (mIdx === 0 || mIdx === 3 || mIdx === 6 || mIdx === 9) && dayInMonth === 1,
    note: `${meta.note} Roman Empire compatibility: ${romanLabel}.`,
  };
}

/** Resolves a 1-indexed month number (1..12) or month name (case-insensitive) to a 0-indexed month index. */
function resolveMonthIndex(monthIndexOrName) {
  if (typeof monthIndexOrName === "number") {
    if (!Number.isInteger(monthIndexOrName) || monthIndexOrName < 1 || monthIndexOrName > 12) {
      throw new Error(`Invalid HEC month index: ${monthIndexOrName} (expected integer 1 to 12)`);
    }
    return monthIndexOrName - 1;
  }
  if (typeof monthIndexOrName === "string") {
    const cleaned = monthIndexOrName.trim().toLowerCase();
    const idx = HEC_MONTHS.findIndex((m) => m.name.toLowerCase() === cleaned);
    if (idx === -1) {
      throw new Error(`Invalid HEC month name: ${monthIndexOrName}`);
    }
    return idx;
  }
  throw new Error(`Invalid HEC month identifier: ${String(monthIndexOrName)}`);
}

/** Converts a Holocene Earth Calendar v2 date back to its exact Gregorian YYYY-MM-DD ISO date. */
export function fromHoloceneEarth(holoceneYear, monthIndexOrName, dayInMonth) {
  if (!Number.isInteger(holoceneYear) || holoceneYear < 9800 || holoceneYear > 19698) {
    throw new Error(`Holocene year out of supported range (9800 to 19698): ${String(holoceneYear)}`);
  }
  const mIdx = resolveMonthIndex(monthIndexOrName);
  const yearLength = holoceneYearLength(holoceneYear);
  const mLen = mIdx === 0 ? (yearLength >= 366 ? 31 : 30) : HEC_MONTHS[mIdx].baseDays;
  if (!Number.isInteger(dayInMonth) || dayInMonth < 1 || dayInMonth > mLen) {
    throw new Error(`Invalid day ${String(dayInMonth)} for ${HEC_MONTHS[mIdx].name} ${holoceneYear} (valid range 1 to ${mLen})`);
  }
  let doyOffset = dayInMonth - 1;
  for (let i = 0; i < mIdx; i++) {
    doyOffset += i === 0 ? (yearLength >= 366 ? 31 : 30) : HEC_MONTHS[i].baseDays;
  }
  const eqStart = northwardEquinoxUtcMidnight(holoceneYear - 9700);
  return isoFromUtcMs(eqStart + doyOffset * DAY_MS);
}

/** Formats an ISO date showing both calendar systems with the chosen primary first. */
export function formatDualDate(isoDate, primary = "holocene") {
  const hec = toHoloceneEarth(isoDate);
  if (primary === "roman") {
    return `${hec.romanLabel} (${hec.formattedFull})`;
  }
  return `${hec.formattedFull} (${hec.romanLabel})`;
}

/** Returns device-local YYYY-MM-DD without UTC evening drift. */
export function localIsoNow(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

let cachedKMin = 318;
let cachedKMax = 354;
let cachedPhaseNodes = null;
let cachedPhaseGlyphs = null;
let cachedBrightEve = null;

function ensureLunarCacheFor(startMs, endMs) {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs > endMs) {
    throw new Error(`Invalid lunar cache range: ${String(startMs)} to ${String(endMs)}`);
  }
  const approxMin = Math.floor(((startMs / DAY_MS + 2440587.5) - 2451550.09766) / 29.530588861) - 3;
  const approxMax = Math.ceil(((endMs / DAY_MS + 2440587.5) - 2451550.09766) / 29.530588861) + 3;
  if (cachedPhaseNodes && approxMin >= cachedKMin && approxMax <= cachedKMax) {
    return;
  }
  cachedKMin = Math.min(cachedKMin, approxMin);
  cachedKMax = Math.max(cachedKMax, approxMax);
  const nodes = [];
  const glyphs = new Map();
  const bright = new Set();
  const glyphOrder = ["○", "◐", "●", "◑"];
  for (let k = cachedKMin; k <= cachedKMax; k++) {
    for (let q = 0; q < 4; q++) {
      const utcMs = lunarPhaseExactUtcMs(k + q * 0.25);
      const iso = isoFromUtcMs(utcMs);
      nodes.push([utcMs, k + q * 0.25]);
      glyphs.set(iso, glyphOrder[q]);
      if (q === 2) {
        const idx = idxFromIso(iso);
        for (let off = -4; off <= 0; off++) {
          bright.add(isoFromIdx(idx + off));
        }
      }
    }
  }
  cachedPhaseNodes = nodes;
  cachedPhaseGlyphs = glyphs;
  cachedBrightEve = bright;
}

/** Returns true if a tidal ratio is a local Perigean King Tide peak (>= 1.56x Moon). */
export function isPeakKingTide(tide, prevTide, nextTide) {
  return tide >= 1.56 && tide >= prevTide && tide >= nextTide;
}

/** Computes raw physical layers for a single UTC civil date and reference location. */
export function computePhysicalDay(iso, loc = "boulder") {
  const isNull = loc === "null";
  if (!isNull && loc !== "boulder") {
    throw new Error(`Invalid reference location: ${String(loc)}`);
  }
  const dtUtc = parseUtcDate(iso);
  const latRad = (isNull ? 0.0 : 40.0) * DEG;
  const utcMs = dtUtc.getTime() + 12 * 3_600_000;
  ensureLunarCacheFor(utcMs - 40 * DAY_MS, utcMs + 40 * DAY_MS);

  const dt = (utcMs - MATRIX_PERI_SOL_MS) / DAY_MS;
  let Mn = (((2 * Math.PI) / MATRIX_ANOM_YR) * dt) % (2 * Math.PI);
  if (Mn < 0) Mn += 2 * Math.PI;
  let E = Mn;
  for (let i = 0; i < 6; i++) {
    E -= (E - MATRIX_ECC_S * Math.sin(E) - Mn) / (1 - MATRIX_ECC_S * Math.cos(E));
  }
  const nu = Math.atan2(
    (Math.sqrt(1 - MATRIX_ECC_S * MATRIX_ECC_S) * Math.sin(E)) / (1 - MATRIX_ECC_S * Math.cos(E)),
    (Math.cos(E) - MATRIX_ECC_S) / (1 - MATRIX_ECC_S * Math.cos(E)),
  );
  const lambda = (((MATRIX_OMEGA_BAR_DEG + (nu * 180) / Math.PI) % 360) + 360) % 360;
  const lamRad = lambda * DEG;
  const r = 1.000001018 * (1 - MATRIX_ECC_S * Math.cos(E));
  const decl = Math.asin(Math.sin(MATRIX_OBLIQ_RAD) * Math.sin(lamRad));
  const cosW = (Math.sin(-0.833 * DEG) - Math.sin(latRad) * Math.sin(decl)) / (Math.cos(latRad) * Math.cos(decl));
  const dayLenHours = (2 * ((Math.acos(Math.max(-1, Math.min(1, cosW))) * 180) / Math.PI)) / 15;
  const tempC = isNull
    ? 27.2 + 1.6 * Math.cos(2 * (lambda - 20) * DEG)
    : 10.5 + 12.5 * Math.sin((lambda - 34) * DEG);

  let p = 0;
  const nodes = cachedPhaseNodes;
  for (let i = 0; i < nodes.length - 1; i++) {
    const [t0, p0] = nodes[i];
    const [t1, p1] = nodes[i + 1];
    if (utcMs >= t0 && utcMs < t1) {
      p = p0 + ((utcMs - t0) / (t1 - t0)) * (p1 - p0);
      break;
    }
  }
  const frac = p - Math.floor(p);
  const mm = (2 * Math.PI * (utcMs - MATRIX_PERIGEE_MS)) / (MATRIX_ANOM_MO * DAY_MS);
  const tM = Math.pow(1 + MATRIX_ECC_M * Math.cos(mm), 3);
  const tS = 0.460 / Math.pow(r, 3);
  const tide = Math.sqrt(tM * tM + tS * tS + 2 * tM * tS * Math.cos(4 * Math.PI * frac));
  const geoEq = Math.pow(Math.cos(lamRad), 2);
  const dayFromAnchor = (utcMs - MATRIX_ANCHOR_MS) / DAY_MS;
  const geoPct = Math.round((0.55 * geoEq + 0.25 * (0.5 + 0.5 * Math.cos((2 * Math.PI * dayFromAnchor) / MATRIX_CARRINGTON)) + 0.20) * 100);
  const solarZenithDeg = Number((90 - Math.abs((isNull ? 0.0 : 40.0) - (decl * 180) / Math.PI)).toFixed(1));

  return {
    solarLambdaDeg: Number(lambda.toFixed(2)),
    solarDistanceAu: Number(r.toFixed(4)),
    solarZenithDeg,
    dayLenHours,
    tempC,
    tide,
    geoPct,
    isGeoPeak: geoEq >= 0.80,
    brightEve: cachedBrightEve.has(iso),
    glyph: cachedPhaseGlyphs.get(iso) ?? "",
  };
}

/** Builds verified 12-month physical matrix data for Holocene Earth 11,726 or Roman Empire 2027. */
export function computeMatrixData(mode = "holocene", loc = "boulder") {
  const isHec = mode === "holocene";
  const startIso = isHec ? "2026-03-20" : "2027-01-01";
  const startIdx = idxFromIso(startIso);
  const cellMap = new Map();
  let thMaxIso = startIso;
  let thMinIso = startIso;
  let thMax = -Infinity;
  let thMin = Infinity;
  let brightEveCount = 0;
  let geoPeakCount = 0;

  for (let i = 0; i < 365; i++) {
    const iso = isoFromIdx(startIdx + i);
    const cur = computePhysicalDay(iso, loc);
    const prev = computePhysicalDay(isoFromIdx(startIdx + i - 1), loc);
    const next = computePhysicalDay(isoFromIdx(startIdx + i + 1), loc);
    const isPeakKing = isPeakKingTide(cur.tide, prev.tide, next.tide);
    const hec = toHoloceneEarth(iso);
    let milestone = BASE_MILESTONES.get(iso) ?? "";
    if (!milestone && isPeakKing) milestone = `Peak King Tide ${cur.tide.toFixed(2)}x`;
    if (cur.tempC > thMax) { thMax = cur.tempC; thMaxIso = iso; }
    if (cur.tempC < thMin) { thMin = cur.tempC; thMinIso = iso; }
    if (cur.brightEve) brightEveCount++;
    if (cur.isGeoPeak) geoPeakCount++;
    cellMap.set(iso, {
      iso,
      dayNum: 0,
      hecCompact: hec.formattedCompact,
      hecFull: hec.formattedFull,
      romanLabel: hec.romanLabel,
      lunarLabel: hec.lunarDayLabel,
      glyph: cur.glyph,
      solarLambdaDeg: cur.solarLambdaDeg,
      solarDistanceAu: cur.solarDistanceAu,
      solarZenithDeg: cur.solarZenithDeg,
      dayLenHours: cur.dayLenHours,
      tempC: cur.tempC,
      tide: cur.tide,
      geoPct: cur.geoPct,
      brightEve: cur.brightEve,
      isGeoPeak: cur.isGeoPeak,
      isPeakKing,
      milestone,
    });
  }

  const maxLbl = loc === "null" ? "Equatorial Sea Temp Peak" : "Thermal Max (+35d lag)";
  const minLbl = loc === "null" ? "Equatorial Sea Temp Trough" : "Thermal Min (+33d lag)";
  const maxCell = cellMap.get(thMaxIso);
  if (maxCell) maxCell.milestone = maxCell.milestone ? `${maxCell.milestone} · ${maxLbl}` : maxLbl;
  const minCell = cellMap.get(thMinIso);
  if (minCell) minCell.milestone = minCell.milestone ? `${minCell.milestone} · ${minLbl}` : minLbl;

  const rows = [];
  if (isHec) {
    let cursor = startIdx;
    for (let i = 0; i < HEC_MONTHS.length; i++) {
      const m = HEC_MONTHS[i];
      const cells = [];
      for (let d = 1; d <= m.baseDays; d++) {
        const iso = isoFromIdx(cursor + d - 1);
        const c = cellMap.get(iso);
        cells.push({ ...c, dayNum: d });
      }
      rows.push({
        label: m.name,
        quarter: m.quarter,
        quarterName: m.quarterName,
        days: m.baseDays,
        color: HEC_COLORS[i],
        card: i === 0 || i === 3 || i === 6 || i === 9,
        cells,
      });
      cursor += m.baseDays;
    }
  } else {
    for (const rm of ROMAN_2027_MONTHS) {
      const cells = [];
      for (let d = 1; d <= rm.days; d++) {
        const iso = `2027-${String(rm.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const c = cellMap.get(iso);
        cells.push({ ...c, dayNum: d });
      }
      rows.push({
        label: rm.name,
        quarter: Math.floor(rm.m / 3) + 1,
        quarterName: `REC Q${Math.floor(rm.m / 3) + 1}`,
        days: rm.days,
        color: "#C3002F",
        card: false,
        cells,
      });
    }
  }

  return {
    mode,
    loc,
    title: isHec ? "Holocene Earth 11,726 (Pure Kepler Wave)" : "Roman Empire 2027 (Compatibility Context)",
    subtitle: REFERENCE_LOCATIONS[loc].label,
    rows,
    brightEveCount,
    geoPeakCount,
  };
}
