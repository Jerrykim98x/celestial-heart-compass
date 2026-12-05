import type { FiveElement, Stem, TenGod } from "../types";

export type Uncertainty = "낮음" | "보통" | "높음";
export type TenGodGroup = "비겁" | "식상" | "재성" | "관성" | "인성";

export interface Factor {
  label: string;
  finding: string;
  detail?: string;
}

/** Envelope shared by every judgement: result + why + which theory/policy + how sure. */
export interface Judgement<T> {
  result: T;
  theory: string;
  policyVersion: string;
  uncertainty: Uncertainty;
  factors: Factor[];
  reviewNeeded: string[];
}

export type StrengthLevel = "태강" | "신강" | "중화" | "신약" | "태약";
export interface StrengthResult {
  verdict: StrengthLevel | "판정 보류";
  deukryeong: boolean;
  rootLevel: "강" | "중" | "약" | "무";
  rootScore: number;
  /** 생조(비겁+인성) / 전체, 보조 지표 */
  supportShare: number;
  coreScore: number;
  groups: Record<TenGodGroup, number>;
  specialReview: string | null;
}

export type PatternStatus = "성립" | "성립 가능성 높음" | "후보" | "변격 검토" | "파격" | "판정 보류";
export interface PatternCandidate {
  name: string;
  stem: Stem | null;
  tenGod: TenGod | null;
  source: "건록" | "양인" | "월겁" | "본기 투출" | "중기 투출" | "여기 투출" | "본기 미투출";
}
export interface PatternResult {
  status: PatternStatus;
  primary: string | null;
  candidates: PatternCandidate[];
  breakers: string[];
  rescuers: string[];
}

export interface YongCandidate {
  element: FiveElement;
  present: boolean;
  rooted: boolean;
  damaged: boolean;
  note: string;
}
export interface TheoryResult {
  theory: "조후" | "억부" | "통관" | "병약";
  /** null = 판단 보류 */
  needed: boolean | null;
  urgency: "높음" | "보통" | "낮음" | "없음";
  problem: string;
  candidates: YongCandidate[];
}

export type UsefulGodMode = "단일 용신" | "주용신·보조용신" | "복합·판정 유보";
export interface UsefulGodResult {
  mode: UsefulGodMode;
  yong: FiveElement | null;
  aux: FiveElement[];
  hee: FiveElement | null;
  gi: FiveElement | null;
  gu: FiveElement | null;
  theories: Record<"johu" | "eokbu" | "tonggwan" | "byeongyak", Judgement<TheoryResult>>;
  conflicts: string[];
}
