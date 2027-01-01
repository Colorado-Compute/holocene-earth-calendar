import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BASE_MILESTONES,
  DAY_MS,
  computePhysicalDay,
  isPeakKingTide,
  isoFromUtcMs,
  toHoloceneEarth,
} from "../src/holocene-earth.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const FEEDS_DIR = join(ROOT, "site", "feeds");
const SRC_LIB = join(ROOT, "src", "holocene-earth.mjs");
const SITE_LIB = join(ROOT, "site", "holocene-earth.mjs");

// Deterministic DTSTAMP keeps generated feeds reproducible across runs.
const DTSTAMP = "20270101T000000Z";
const START_ISO = "2026-03-20";
const TOTAL_DAYS = 731; // 2026-03-20..2028-03-19 inclusive (HEC 11726 + 11727 leap year)

function compactDate(iso) {
  return iso.replaceAll("-", "");
}

function nextDayIso(iso) {
  return isoFromUtcMs(Date.parse(`${iso}T00:00:00Z`) + DAY_MS);
}

function escapeIcsText(text) {
  return String(text)
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\r\n", "\\n")
    .replaceAll("\n", "\\n");
}

function foldLine(line) {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const parts = [];
  let chunk = "";
  let chunkBytes = 0;
  let maxBytes = 75;
  for (const ch of line) {
    const len = Buffer.byteLength(ch, "utf8");
    if (chunkBytes + len > maxBytes) {
      parts.push(parts.length === 0 ? chunk : ` ${chunk}`);
      chunk = "";
      chunkBytes = 0;
      maxBytes = 74;
    }
    chunk += ch;
    chunkBytes += len;
  }
  if (chunk.length > 0) {
    parts.push(parts.length === 0 ? chunk : ` ${chunk}`);
  }
  return parts.join("\r\n");
}

function buildCalendar(calName, calDesc, events) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Colorado Compute//Holocene Earth Calendar v2//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    foldLine(`X-WR-CALNAME:${escapeIcsText(calName)}`),
    foldLine(`X-WR-CALDESC:${escapeIcsText(calDesc)}`),
    "X-WR-TIMEZONE:UTC",
  ];
  for (const ev of events) {
    lines.push("BEGIN:VEVENT");
    lines.push(foldLine(`UID:${ev.uid}`));
    lines.push(`DTSTAMP:${DTSTAMP}`);
    lines.push(`DTSTART;VALUE=DATE:${compactDate(ev.startIso)}`);
    lines.push(`DTEND;VALUE=DATE:${compactDate(ev.endIso)}`);
    lines.push(foldLine(`SUMMARY:${escapeIcsText(ev.summary)}`));
    lines.push(foldLine(`DESCRIPTION:${escapeIcsText(ev.description)}`));
    if (ev.categories) {
      lines.push(foldLine(`CATEGORIES:${ev.categories}`));
    }
    lines.push("TRANSP:TRANSPARENT");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

function generate() {
  mkdirSync(FEEDS_DIR, { recursive: true });
  copyFileSync(SRC_LIB, SITE_LIB);

  const startMs = Date.parse(`${START_ISO}T00:00:00Z`);
  const dateEvents = [];
  const forceEvents = [];

  for (let i = 0; i < TOTAL_DAYS; i++) {
    const iso = isoFromUtcMs(startMs + i * DAY_MS);
    const endIso = nextDayIso(iso);
    const hec = toHoloceneEarth(iso);
    const phys = computePhysicalDay(iso, "boulder");
    const prev = computePhysicalDay(isoFromUtcMs(startMs + (i - 1) * DAY_MS), "boulder");
    const next = computePhysicalDay(isoFromUtcMs(startMs + (i + 1) * DAY_MS), "boulder");
    const isPeakKing = isPeakKingTide(phys.tide, prev.tide, next.tide);

    const lunarPart = hec.lunarOffsetDays === 0 ? `${hec.lunarGlyph} ${hec.lunarDayLabel}` : hec.lunarDayLabel;
    dateEvents.push({
      uid: `hec-date-${iso}@holocene-earth.coloradocompute.org`,
      startIso: iso,
      endIso,
      summary: `${hec.monthName} ${hec.dayInMonth}, ${hec.holoceneYear} · ${lunarPart}`,
      description: `${hec.formattedFull}. Day ${hec.dayOfYear} of ${hec.yearLength} (${hec.quarterName}, solar arc ${hec.solarArcDeg} deg). Roman Empire date: ${hec.romanLabel}.`,
      categories: hec.isCardinal ? "HEC,CARDINAL" : "HEC",
    });

    const notes = [];
    if (hec.lunarOffsetDays === 0) {
      notes.push(`${hec.lunarGlyph} ${hec.lunarPhaseKind} Moon`);
    }
    if (BASE_MILESTONES.has(iso)) {
      notes.push(BASE_MILESTONES.get(iso));
    }
    if (isPeakKing) {
      notes.push(`Peak King Tide ${phys.tide.toFixed(2)}x`);
    }
    if (notes.length > 0) {
      forceEvents.push({
        uid: `hec-force-${iso}@holocene-earth.coloradocompute.org`,
        startIso: iso,
        endIso,
        summary: notes.join(" · "),
        description: `Holocene Earth: ${hec.formattedFull}. Roman Empire: ${hec.romanLabel}. Solar longitude ${phys.solarLambdaDeg} deg (${phys.solarDistanceAu} AU). Tidal ratio ${phys.tide.toFixed(2)}x. Geo coupling index ${phys.geoPct}%.${phys.brightEve ? " Within 5-night Moonlight wave." : ""}`,
        categories: "HEC,ASTRONOMY,FORCES",
      });
    }
  }

  const datesIcs = buildCalendar(
    "Holocene Earth Calendar Dates (HEC v2)",
    "All-day Holocene Earth Calendar dates (HEC 11726 to 11727, Pure Kepler Wave, global UTC 0 deg) with Meeus Ch. 49 lunar day labels.",
    dateEvents,
  );
  const forcesIcs = buildCalendar(
    "Holocene Earth Physical Forces",
    "Verified NASA GSFC eclipses, USNO apsides, Meeus Ch. 49 exact lunar quarter days, cardinal equinoxes/solstices, and Peak King Tides (2026-03-20 to 2028-03-19).",
    forceEvents,
  );

  writeFileSync(join(FEEDS_DIR, "holocene-earth-dates.ics"), datesIcs, "utf8");
  writeFileSync(join(FEEDS_DIR, "holocene-physical-forces.ics"), forcesIcs, "utf8");

  console.log(`Synced site/holocene-earth.mjs`);
  console.log(`Wrote holocene-earth-dates.ics (${dateEvents.length} events, ${datesIcs.length} bytes)`);
  console.log(`Wrote holocene-physical-forces.ics (${forceEvents.length} events, ${forcesIcs.length} bytes)`);
}

generate();
