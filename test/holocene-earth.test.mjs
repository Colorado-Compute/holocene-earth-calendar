import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  DAY_MS,
  HEC_MONTHS,
  computeMatrixData,
  computePhysicalDay,
  formatDualDate,
  fromHoloceneEarth,
  holoceneYearLength,
  isHoloceneLeapYear,
  isPeakKingTide,
  isoFromUtcMs,
  toHoloceneEarth,
} from "../src/holocene-earth.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

test("Pure Kepler Wave months sum to 365 common / 366 leap days", () => {
  assert.equal(HEC_MONTHS.length, 12);
  const sum = HEC_MONTHS.reduce((acc, m) => acc + m.baseDays, 0);
  assert.equal(sum, 365);
  assert.equal(HEC_MONTHS[0].baseDays, 30);
  assert.equal(HEC_MONTHS[3].baseDays, 32);
  assert.equal(HEC_MONTHS[9].baseDays, 29);
  assert.equal(HEC_MONTHS[11].baseDays, 30);
});

test("Verified Section 5 Meeus Ch. 27 and Ch. 49 test vectors (global UTC)", () => {
  const vectors = [
    ["2026-03-19", { lunarDayLabel: "New", monthName: "Dodena", dayInMonth: 30, holoceneYear: 11725, monthLength: 30 }],
    ["2026-03-20", { lunarDayLabel: "Seed 1", monthName: "Monena", dayInMonth: 1, holoceneYear: 11726, monthLength: 30, quarterName: "Q1 Northward", isCardinal: true }],
    ["2026-06-20", { lunarDayLabel: "Seed 5", monthName: "Tetrena", dayInMonth: 1, holoceneYear: 11726, monthLength: 32 }],
    ["2026-07-21", { lunarDayLabel: "First", monthName: "Tetrena", dayInMonth: 32, holoceneYear: 11726 }],
    ["2026-09-22", { lunarDayLabel: "Glow 4", monthName: "Heptena", dayInMonth: 1, holoceneYear: 11726, monthLength: 30 }],
    ["2026-12-21", { lunarDayLabel: "Glow 4", monthName: "Decena", dayInMonth: 1, holoceneYear: 11726, monthLength: 29 }],
    ["2026-12-31", { lunarDayLabel: "Still 1", monthName: "Decena", dayInMonth: 11, holoceneYear: 11726, dayOfYear: 287 }],
    ["2027-01-01", { lunarDayLabel: "Still 2", monthName: "Decena", dayInMonth: 12, holoceneYear: 11726, dayOfYear: 288 }],
    ["2027-03-20", { lunarDayLabel: "Glow 5", monthName: "Monena", dayInMonth: 1, holoceneYear: 11727, yearLength: 366, monthLength: 31 }],
    ["2027-04-19", { monthName: "Monena", dayInMonth: 31, holoceneYear: 11727, dayOfYear: 31 }],
    ["2028-03-19", { lunarDayLabel: "Still 2", monthName: "Dodena", dayInMonth: 30, holoceneYear: 11727, dayOfYear: 366, monthLength: 30 }],
  ];
  for (const [iso, expected] of vectors) {
    const actual = toHoloceneEarth(iso);
    for (const [k, v] of Object.entries(expected)) {
      assert.equal(actual[k], v, `${iso} field ${k}: expected ${v}, got ${actual[k]}`);
    }
  }
});

test("100-year continuity (2026-01-01 to 2125-12-31)", () => {
  const startMs = Date.UTC(2026, 0, 1);
  const endMs = Date.UTC(2125, 11, 31);
  let prev = toHoloceneEarth(isoFromUtcMs(startMs));
  let leapCount = 0;
  for (let y = 11726; y < 11826; y++) {
    const len = holoceneYearLength(y);
    assert.ok(len === 365 || len === 366, `Unexpected year length ${len} for ${y}`);
    if (len === 366) leapCount++;
  }
  assert.ok(leapCount >= 23 && leapCount <= 26, `Unexpected leap year count in 100 yrs: ${leapCount}`);
  assert.equal(isHoloceneLeapYear(11726), false);
  assert.equal(isHoloceneLeapYear(11727), true);

  for (let ms = startMs + DAY_MS; ms <= endMs; ms += DAY_MS) {
    const cur = toHoloceneEarth(isoFromUtcMs(ms));
    if (cur.holoceneYear === prev.holoceneYear) {
      assert.equal(cur.dayOfYear, prev.dayOfYear + 1);
    } else {
      assert.equal(cur.holoceneYear, prev.holoceneYear + 1);
      assert.equal(cur.dayOfYear, 1);
      assert.equal(prev.dayOfYear, prev.yearLength);
    }
    prev = cur;
  }
});

test("10-year bidirectional round-trip and strict invalid rejection", () => {
  const startMs = Date.UTC(2026, 0, 1);
  const endMs = Date.UTC(2035, 11, 31);
  for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
    const iso = isoFromUtcMs(ms);
    const hec = toHoloceneEarth(iso);
    assert.equal(fromHoloceneEarth(hec.holoceneYear, hec.monthIndex, hec.dayInMonth), iso);
    assert.equal(fromHoloceneEarth(hec.holoceneYear, hec.monthName.toLowerCase(), hec.dayInMonth), iso);
  }
  assert.throws(() => fromHoloceneEarth(11726, "Monena", 31)); // common year
  assert.equal(fromHoloceneEarth(11727, "Monena", 31), "2027-04-19"); // leap year
  assert.throws(() => fromHoloceneEarth(11726, "Decena", 30));
  assert.throws(() => fromHoloceneEarth(11726, "Dodena", 31));
  assert.throws(() => fromHoloceneEarth(11726, 13, 1));
  assert.throws(() => fromHoloceneEarth(11726, "January", 1));
  assert.throws(() => fromHoloceneEarth(9799, 1, 1));
  assert.throws(() => fromHoloceneEarth(19699, 1, 1));
  assert.throws(() => fromHoloceneEarth(9000, 1, 1));
  assert.throws(() => toHoloceneEarth("2026-02-30"));
  assert.throws(() => toHoloceneEarth("not-a-date"));
});

test("Supported range boundaries (9800 and 19698) produce valid 4-digit ISO round-trips", () => {
  for (const [y, m, d] of [[9800, 1, 1], [9800, 12, 30], [19698, 1, 1], [19698, 12, 30]]) {
    const iso = fromHoloceneEarth(y, m, d);
    assert.match(iso, /^\d{4}-\d{2}-\d{2}$/, `Expected 4-digit ISO for ${y}-${m}-${d}, got ${iso}`);
    const back = toHoloceneEarth(iso);
    assert.equal(back.holoceneYear, y);
    assert.equal(back.monthIndex, m);
    assert.equal(back.dayInMonth, d);
  }
});

test("Invalid computePhysicalDay input does not poison lunar cache", () => {
  const before = computePhysicalDay("2026-03-20", "boulder");
  assert.throws(() => computePhysicalDay("not-a-date", "boulder"));
  assert.throws(() => computePhysicalDay("2026-03-20", "mars"));
  const after = computePhysicalDay("2026-03-20", "boulder");
  assert.equal(after.tide, before.tide);
  assert.equal(after.glyph, before.glyph);
  assert.equal(after.brightEve, before.brightEve);
  assert.equal(isPeakKingTide(1.58, 1.55, 1.54), true);
  assert.equal(isPeakKingTide(1.55, 1.50, 1.50), false);
});

test("formatDualDate respects primary mode", () => {
  assert.equal(formatDualDate("2027-01-01", "holocene"), "Still 2, Decena 12, 11726 (Jan 1, 2027)");
  assert.equal(formatDualDate("2027-01-01", "roman"), "Jan 1, 2027 (Still 2, Decena 12, 11726)");
});

test("computeMatrixData covers HEC 11726, Null Island, and REC 2027", () => {
  const hecBoulder = computeMatrixData("holocene", "boulder");
  assert.equal(hecBoulder.rows.length, 12);
  assert.equal(hecBoulder.rows.reduce((s, r) => s + r.cells.length, 0), 365);
  assert.equal(hecBoulder.brightEveCount, 62);
  assert.equal(hecBoulder.geoPeakCount, 108);

  const hecNull = computeMatrixData("holocene", "null");
  assert.ok(hecNull.subtitle.includes("Station 13010 Soul"));
  const eqDay = hecNull.rows[0].cells[0];
  assert.ok(Math.abs(eqDay.dayLenHours - 12.12) < 0.1);
  assert.ok(eqDay.solarZenithDeg >= 89.5);

  const rec2027 = computeMatrixData("roman", "boulder");
  assert.equal(rec2027.rows.length, 12);
  assert.equal(rec2027.rows.reduce((s, r) => s + r.cells.length, 0), 365);
  assert.equal(rec2027.brightEveCount, 60);
  assert.ok(rec2027.geoPeakCount >= 100);
});

test("site/holocene-earth.mjs stays byte-identical to src/holocene-earth.mjs", () => {
  const src = readFileSync(join(ROOT, "src", "holocene-earth.mjs"));
  const site = readFileSync(join(ROOT, "site", "holocene-earth.mjs"));
  assert.ok(src.equals(site), "Run `npm run build:feeds` to sync site/holocene-earth.mjs");
});

test("Generated RFC 5545 .ics feeds are valid CRLF calendars with 731 daily dates", () => {
  const datesRaw = readFileSync(join(ROOT, "site", "feeds", "holocene-earth-dates.ics"), "utf8");
  const forcesRaw = readFileSync(join(ROOT, "site", "feeds", "holocene-physical-forces.ics"), "utf8");
  for (const [name, raw] of [["dates", datesRaw], ["forces", forcesRaw]]) {
    assert.ok(raw.startsWith("BEGIN:VCALENDAR\r\n"), `${name} missing BEGIN:VCALENDAR`);
    assert.ok(raw.endsWith("END:VCALENDAR\r\n"), `${name} missing END:VCALENDAR`);
    assert.ok(!/(?<!\r)\n/.test(raw), `${name} contains bare LF`);
    assert.ok(raw.includes("DTSTAMP:20270101T000000Z\r\n"), `${name} missing deterministic DTSTAMP`);
  }
  const dateCount = (datesRaw.match(/BEGIN:VEVENT\r\n/g) ?? []).length;
  const forceCount = (forcesRaw.match(/BEGIN:VEVENT\r\n/g) ?? []).length;
  assert.equal(dateCount, 731);
  assert.ok(forceCount >= 100, `Expected >= 100 force events, got ${forceCount}`);
  assert.ok(forcesRaw.includes("Partial Lunar Eclipse (93%\\, mag 0.9319)"));
  assert.ok(forcesRaw.includes("Total Solar Eclipse (6m 23s)"));
});
