/**
- Domain types shared by the UI, the (future) calculation engine and the (future) AI layer.
- Keep these framework-agnostic so they can be reused by server functions and DB rows later.
 */

export type Gender = "female" | "male";
export type CalendarType = "solar" | "lunar";

export interface BirthInfo {
  name: string;
  gender: Gender;
  /** "YYYY-MM-DD" as entered (solar or lunar per `calendar`); zero-padded after validation. */
  birthDate: string;
  calendar: CalendarType;
  /** Lunar input only: the date is in a leap month (윤달). */
  isLeapMonth: boolean;
  /** HH:mm, 24h. Empty when `timeUnknown` is true. */
  birthTime: string;
  timeUnknown: boolean;
  /** Id from the engine's built-in birth place list (coordinates + IANA time zone). */
  birthPlaceId: string;
}

export type ReunionContactStatus = "contacting" | "no_contact" | "sns_only" | "blocked";

export interface ReunionContext {
  breakupYear?: number;
  breakupMonth?: number;
  contactStatus: ReunionContactStatus;
}

export type ReportKind = "personal" | "couple" | "reunion" | "destiny";

export type AnalysisTabId =
  | "overview"
  | "destiny"
  | "reunion"
  | "saju"
  | "ziwei"
  | "astrology"
  | "compatibility"
  | "flow";

export interface AnalysisDetail {
  heading: string;
  body: string;
}

export interface AnalysisEvidence {
  label: string;
  value: string;
  note?: string;
}

/** One tab of the report: title, summary, detailed explanation, and the basis for it. */
export interface AnalysisSection {
  id: AnalysisTabId;
  label: string;
  hanja: string;
  title: string;
  summary: string;
  keywords: string[];
  details: AnalysisDetail[];
  evidence: AnalysisEvidence[];
}

export type FiveElement = "wood" | "fire" | "earth" | "metal" | "water";

export interface SajuPillar {
  position: "시주" | "일주" | "월주" | "연주";
  stem: string;
  branch: string;
  stemElement: FiveElement;
  branchElement: FiveElement;
  tenGod: string;
}

export interface ZiweiPalace {
  name: string;
  branch: string;
  stars: string[];
  highlight?: boolean;
}

export interface AstroPlacement {
  body: string;
  glyph: string;
  sign: string;
  house: string;
  meaning: string;
}

export interface CompatibilityDimension {
  label: string;
  score: number;
  comment: string;
}

export interface FlowPeriod {
  period: string;
  title: string;
  description: string;
  tone: "rise" | "steady" | "caution";
}

export interface FortuneReport {
  id: string;
  kind: ReportKind;
  createdAt: string;
  subjects: [BirthInfo] | [BirthInfo, BirthInfo];
  headline: string;
  sections: AnalysisSection[];
  saju: { pillars: SajuPillar[]; elements: Record<FiveElement, number> };
  ziwei: { palaces: ZiweiPalace[] };
  astrology: { placements: AstroPlacement[] };
  compatibility: { score: number; dimensions: CompatibilityDimension[] };
  flow: FlowPeriod[];
}

/** What the input pages hand to the report page. */
export type AnalysisRequest =
  | { kind: "personal"; subjects: [BirthInfo] }
  | { kind: "destiny"; subjects: [BirthInfo] }
  | { kind: "couple"; subjects: [BirthInfo, BirthInfo] }
  | { kind: "reunion"; subjects: [BirthInfo, BirthInfo]; reunion: ReunionContext };
