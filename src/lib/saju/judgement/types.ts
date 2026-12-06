import type { Branch, Computed, FiveElement, HiddenStemEntry, PillarKey, Relation, Stem, TenGod } from "../types";

export type TenGodGroup = "비겁" | "식상" | "재성" | "관성" | "인성";
export interface Factor { label: string; finding: string; detail: string }
export interface Judgement<T> {
  result: T;
  theory: string;
  policyVersion: string;
  uncertainty: "낮음" | "보통" | "높음";
  factors: Factor[];
  reviewNeeded: string[];
  sources: { title: string; url: string }[];
}
export type StrengthLevel = "태강" | "신강" | "중화" | "신약" | "태약";
export interface RootEvidence {
  key: PillarKey; branch: Branch; stem: Stem; role: HiddenStemEntry["role"];
  kind: "본기근" | "잔기근";
  relations: Relation[];
  /** Relation matches are not a calculation of damage or lost roots. */
  action: Computed<"유효" | "약화" | "소멸">;
}
export interface ExposureEvidence {
  origin: PillarKey; stem: Stem; role: HiddenStemEntry["role"];
  positions: PillarKey[]; relations: Relation[];
}
export interface GroupEvidence {
  key: PillarKey; stem: Stem; layer: "천간" | "지장간";
  tenGod: TenGod; group: TenGodGroup;
}
export interface MonthEvidence {
  branch: Branch; mainStem: Stem;
  /** Main qi is NOT actual ruling qi. */
  mainGroup: TenGodGroup;
  siryeong: Computed<Stem>;
  elapsedDays: Computed<number>;
  schedule: { stem: Stem; role: HiddenStemEntry["role"]; fromDay: number; toDay: number }[];
}
export interface StrengthResult {
  verdict: Computed<StrengthLevel>;
  month: MonthEvidence;
  roots: RootEvidence[];
  exposures: ExposureEvidence[];
  groups: GroupEvidence[];
  specialReview: string[];
}
export type PatternStatus = "성립" | "성립 가능성 높음" | "후보" | "변격 검토" | "파격" | "판정 보류";
export interface PatternCandidate {
  name: string; stem: Stem; tenGod: TenGod;
  source: "건록" | "양인" | "월겁" | "본기 투출" | "중기 투출" | "여기 투출" | "본기 미투출";
  positions: PillarKey[];
}
export interface PatternRisk {
  candidate: string; problem: string;
  breakers: { key: PillarKey; stem: Stem; tenGod: TenGod }[];
  rescuers: { key: PillarKey; stem: Stem; tenGod: TenGod }[];
  conclusion: Computed<"파격" | "구응">;
}
export interface PatternResult {
  status: PatternStatus;
  primary: Computed<string>;
  candidates: PatternCandidate[];
  risks: PatternRisk[];
  monthRelations: Relation[];
}
export interface YongCandidate {
  element: FiveElement; stems: Stem[];
  role: "검토 후보";
  presence: {
    visible: PillarKey[];
    hidden: PillarKey[];
    exposed: PillarKey[];
    roots: RootEvidence[];
    relations: Relation[];
    /** No 合化, no automatic destruction by 冲. */
    action: Computed<"유효" | "약화" | "소멸">;
  };
  problem: string;
  source: string;
}
export interface TheoryResult {
  theory: "조후" | "억부" | "통관" | "병약";
  needed: Computed<boolean>;
  urgency: Computed<"높음" | "보통" | "낮음" | "없음">;
  problem: string;
  candidates: YongCandidate[];
}
export type UsefulGodMode = "단일 용신" | "주용신·보조용신" | "복합·판정 유보";
export interface UsefulGodResult {
  mode: UsefulGodMode;
  yong: Computed<FiveElement>;
  aux: Computed<FiveElement[]>;
  hee: Computed<FiveElement[]>;
  gi: Computed<FiveElement[]>;
  gu: Computed<FiveElement[]>;
  theories: Record<"johu" | "eokbu" | "tonggwan" | "byeongyak", Judgement<TheoryResult>>;
  conflicts: { theories: string[]; elements: FiveElement[]; explanation: string }[];
}
