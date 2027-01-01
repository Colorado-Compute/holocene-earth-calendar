export type CalendarSystem = "holocene" | "roman";
export type LunarPhaseKind = "New" | "First" | "Full" | "Last";
export type MatrixLocation = "boulder" | "null";

export interface HecMonthMeta {
  readonly name: string;
  readonly quarter: number;
  readonly quarterName: string;
  readonly baseDays: number;
  readonly arcDeg: number;
  readonly meanArcDays: number;
  readonly note: string;
}

export interface ReferenceLocationMeta {
  readonly id: MatrixLocation;
  readonly name: string;
  readonly latitudeDeg: number;
  readonly longitudeDeg: number;
  readonly label: string;
}

export interface HoloceneEarthDate {
  isoDate: string;
  holoceneYear: number;
  dayOfYear: number;
  yearLength: number;
  quarter: number;
  quarterName: string;
  monthIndex: number;
  monthName: string;
  monthLength: number;
  dayInMonth: number;
  solarArcDeg: number;
  lunarDayLabel: string;
  lunarPhaseKind: LunarPhaseKind;
  lunarGlyph: string;
  lunarOffsetDays: number;
  formattedFull: string;
  formattedCompact: string;
  romanLabel: string;
  isCardinal: boolean;
  note: string;
}

export interface PhysicalDayData {
  solarLambdaDeg: number;
  solarDistanceAu: number;
  solarZenithDeg: number;
  dayLenHours: number;
  tempC: number;
  tide: number;
  geoPct: number;
  isGeoPeak: boolean;
  brightEve: boolean;
  glyph: string;
}

export interface MatrixDayCell {
  iso: string;
  dayNum: number;
  hecCompact: string;
  hecFull: string;
  romanLabel: string;
  lunarLabel: string;
  glyph: string;
  solarLambdaDeg: number;
  solarDistanceAu: number;
  solarZenithDeg: number;
  dayLenHours: number;
  tempC: number;
  tide: number;
  geoPct: number;
  brightEve: boolean;
  isGeoPeak: boolean;
  isPeakKing: boolean;
  milestone: string;
}

export interface MatrixRow {
  label: string;
  quarter: number;
  quarterName: string;
  days: number;
  color: string;
  card: boolean;
  cells: MatrixDayCell[];
}

export interface MatrixDataset {
  mode: CalendarSystem;
  loc: MatrixLocation;
  title: string;
  subtitle: string;
  rows: MatrixRow[];
  brightEveCount: number;
  geoPeakCount: number;
}

export const DAY_MS: number;
export const HEC_MONTHS: ReadonlyArray<HecMonthMeta>;
export const REFERENCE_LOCATIONS: Readonly<Record<MatrixLocation, ReferenceLocationMeta>>;
export const BASE_MILESTONES: Map<string, string>;

export function isoFromUtcMs(utcMs: number): string;
export function northwardEquinoxUtcMs(gregYear: number): number;
export function northwardEquinoxUtcMidnight(gregYear: number): number;
export function holoceneYearLength(holoceneYear: number): number;
export function isHoloceneLeapYear(holoceneYear: number): boolean;
export function lunarPhaseExactUtcMs(k: number): number;
export function toHoloceneEarth(isoDate: string): HoloceneEarthDate;
export function fromHoloceneEarth(
  holoceneYear: number,
  monthIndexOrName: number | string,
  dayInMonth: number,
): string;
export function formatDualDate(isoDate: string, primary?: CalendarSystem): string;
export function localIsoNow(now?: Date): string;
export function isPeakKingTide(tide: number, prevTide: number, nextTide: number): boolean;
export function computePhysicalDay(iso: string, loc?: MatrixLocation): PhysicalDayData;
export function computeMatrixData(mode?: CalendarSystem, loc?: MatrixLocation): MatrixDataset;
