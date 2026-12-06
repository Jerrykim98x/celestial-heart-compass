import type { SajuPolicy } from "./policy";
import type { Judgement, StrengthResult, PatternResult, UsefulGodResult } from "./judgement/types";

/* ---------- Input ---------- */

export type CalendarSystem = "solar" | "lunar";
export type Gender = "female" | "male";

export interface CivilDate {
  year: number;
  month: number;
  day: number;
}

export interface CivilTime {
  hour: number;
  minute: number;
}

export interface BirthLocation {
  id: string;
  nameKo: string;
  country: string;
  latitude: number;
  /** East positive, degrees. */
  longitude: number;
  /** IANA time zone id, e.g. "Asia/Seoul". */
  timeZone: string;
}

export interface SajuInput {
  gender: Gender;
  calendar: CalendarSystem;
  /** As entered: solar date, or lunar date when `calendar` is "lunar". */
  date: CivilDate;
  /** Only meaningful for lunar input. */
  isLeapMonth: boolean;
  /** `null` = birth time unknown. Civil clock time at the birth place. */
  time: CivilTime | null;
  location: BirthLocation;
}

/* ---------- Result envelope ---------- */

export type UnavailableReason =
  | "TIME_UNKNOWN"
  | "NOT_IMPLEMENTED"
  | "OUT_OF_RANGE"
  | "INVALID_INPUT"
  | "NONEXISTENT_LOCAL_TIME"
  | "AMBIGUOUS_TERM_BOUNDARY"
  | "DEPENDENCY_UNAVAILABLE";

/**
 * Every derived value says whether it was really computed. Nothing is ever filled with sample data:
 * a value that was not computed is `unavailable` with a reason.
 */
export type Computed<T> =
  | { status: "computed"; value: T; basis: string[] }
  | { status: "candidates"; values: T[]; basis: string[] }
  | { status: "unavailable"; reason: UnavailableReason; detail?: string };

export type WarningCode =
  | "TERM_BOUNDARY_NEAR"
  | "TERM_DAY_TIME_UNKNOWN"
  | "HISTORICAL_UTC_OFFSET"
  | "AMBIGUOUS_LOCAL_TIME"
  | "ZISHI_HOUR";

export interface EngineWarning {
  code: WarningCode;
  message: string;
}

/* ---------- Symbols ---------- */

export type Stem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";
export type Branch = "子" | "丑" | "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥";
export type FiveElement = "wood" | "fire" | "earth" | "metal" | "water";
export type YinYang = "yang" | "yin";

export interface Pillar {
  stem: Stem;
  branch: Branch;
}

export type PillarKey = "year" | "month" | "day" | "hour";

export type TenGod = "비견" | "겁재" | "식신" | "상관" | "편재" | "정재" | "편관" | "정관" | "편인" | "정인";

/* ---------- Normalised birth moment ---------- */

export interface SolarTermEvent {
  name: string;
  /** Apparent solar ecliptic longitude in degrees. */
  longitude: number;
  /** Month-opening term (節) vs. mid-month term (中氣). */
  isJeol: boolean;
  instantUtc: string;
}

export interface NormalizedBirth {
  solarDate: CivilDate;
  lunarDate: (CivilDate & { isLeapMonth: boolean }) | null;
  timeKnown: boolean;
  /** ISO instant; null when time is unknown. */
  utcInstant: string | null;
  /** UTC offset in effect at the birth place at that moment (includes DST). */
  utcOffsetMinutes: number | null;
  /** Wall clock shifted to local mean solar time, "YYYY-MM-DDTHH:mm:ss". */
  localMeanTime: string | null;
  /** Local apparent (true) solar time, "YYYY-MM-DDTHH:mm:ss". */
  trueSolarTime: string | null;
  /** Clock actually used for the hour pillar / day boundary under the policy. */
  effectiveTime: string | null;
  corrections: {
    /** Local mean time minus civil clock, minutes. */
    longitudeMinutes: number;
    /** Daylight saving contained in the civil clock at birth, minutes (0 when none). Part of `longitudeMinutes`. */
    daylightSavingMinutes: number;
    /** Apparent minus mean solar time, minutes. */
    equationOfTimeMinutes: number;
  } | null;
  /** 節 instants that fall on the civil birth date at the birth place. */
  jeolOnBirthDate: SolarTermEvent[];
}

/* ---------- Chart ---------- */

export interface HiddenStemEntry {
  stem: Stem;
  role: "여기" | "중기" | "정기";
  days: number | null;
}

export interface Relation {
  type: "천간합" | "육합" | "삼합" | "방합" | "충" | "형" | "파" | "해";
  members: PillarKey[];
  note?: string;
}

export interface LuckPeriod {
  startAge: number;
  pillar: Pillar;
  startsAtUtc: string;
}

export interface SajuChart {
  meta: {
    engine: string;
    engineVersion: string;
    policy: SajuPolicy;
    warnings: EngineWarning[];
  };
  input: SajuInput;
  normalized: Computed<NormalizedBirth>;
  pillars: Record<PillarKey, Computed<Pillar>>;
  hiddenStems: Record<PillarKey, Computed<HiddenStemEntry[]>>;
  tenGods: Record<PillarKey, Computed<{ stem: TenGod | "일원"; branch: TenGod }>>;
  elements: Computed<{ counts: Record<FiveElement, number>; includesHour: boolean }>;
  relations: Computed<Relation[]>;
  strength: Computed<{ verdict: "신강" | "중화" | "신약"; score: number; factors: string[] }>;
  pattern: Computed<{ name: string }>;
  usefulGod: Computed<{ yong: FiveElement; hee: FiveElement[]; gi: FiveElement[]; method: string }>;
  daeun: Computed<{ direction: "순행" | "역행"; periods: LuckPeriod[] }>;
  seun: Computed<{ year: number; pillar: Pillar }[]>;
}
