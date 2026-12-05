import { BRANCHES } from "../tables/branches";
import { STEMS } from "../tables/stems";
import type { Branch, FiveElement, HiddenStemEntry, PillarKey, Relation, Stem } from "../types";
import type { TenGodGroup } from "./types";

export const CYCLE: FiveElement[] = ["wood", "fire", "earth", "metal", "water"];
export const EL_KO: Record<FiveElement, string> = { wood: "목", fire: "화", earth: "토", metal: "금", water: "수" };
const idx = (e: FiveElement) => CYCLE.indexOf(e);
export const generates = (e: FiveElement) => CYCLE[(idx(e) + 1) % 5]!;
export const controls = (e: FiveElement) => CYCLE[(idx(e) + 2) % 5]!;
export const controller = (e: FiveElement) => CYCLE[(idx(e) + 3) % 5]!;
export const producer = (e: FiveElement) => CYCLE[(idx(e) + 4) % 5]!;
export const stemEl = (s: Stem) => STEMS.find((x) => x.char === s)!.element;
export const branchEl = (b: Branch) => BRANCHES.find((x) => x.char === b)!.element;
const GROUPS: TenGodGroup[] = ["비겁", "식상", "재성", "관성", "인성"];
export const groupOf = (dm: FiveElement, e: FiveElement): TenGodGroup => GROUPS[(idx(e) - idx(dm) + 5) % 5]!;
export const elementOfGroup = (dm: FiveElement, g: TenGodGroup) => CYCLE[(idx(dm) + GROUPS.indexOf(g)) % 5]!;

export interface JudgementInput {
  dayStem: Stem;
  /** Heavenly stems other than the day master. */
  stems: { key: PillarKey; stem: Stem }[];
  branches: { key: PillarKey; branch: Branch; hidden: HiddenStemEntry[] }[];
  relations: Relation[];
  /** 사령 stem of the month branch at birth; null when it could not be determined. */
  siryeong: Stem | null;
  siryeongNote: string;
}

/** Fixed weights of judgement-v1 (auxiliary numbers only; never the sole basis of a verdict). */
export const RULES = {
  version: "judgement-v1",
  monthBranchWeight: 2,
  clashFactor: 0.5,
  roleWeight: { 정기: 1, 중기: 0.5, 여기: 0.3 } as Record<HiddenStemEntry["role"], number>,
  positionWeight: { month: 1, day: 0.9, hour: 0.7, year: 0.6 } as Record<PillarKey, number>,
};

export const inClash = (inp: JudgementInput, key: PillarKey) =>
  inp.relations.some((r) => r.type === "충" && r.members.includes(key));
export const stemCombined = (inp: JudgementInput, key: PillarKey) =>
  inp.relations.some((r) => r.type === "천간합" && r.members.includes(key));

/** Element weights: each stem 1, each branch 1 split by 월률분야 days, month branch ×2, clashed branch ×0.5. */
export function elementWeights(inp: JudgementInput): Record<FiveElement, number> {
  const w: Record<FiveElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const s of inp.stems) w[stemEl(s.stem)] += 1;
  for (const b of inp.branches) {
    const total = b.hidden.reduce((a, h) => a + (h.days ?? 0), 0) || 1;
    const mult = (b.key === "month" ? RULES.monthBranchWeight : 1) * (inClash(inp, b.key) ? RULES.clashFactor : 1);
    for (const h of b.hidden) w[stemEl(h.stem)] += ((h.days ?? 0) / total) * mult;
  }
  return w;
}

export function presence(inp: JudgementInput, e: FiveElement) {
  const st = inp.stems.filter((s) => stemEl(s.stem) === e);
  const dmSame = stemEl(inp.dayStem) === e;
  const roots = inp.branches.filter((b) => b.hidden.some((h) => stemEl(h.stem) === e));
  const present = st.length > 0 || dmSame || roots.some((b) => branchEl(b.branch) === e);
  const rooted = roots.length > 0;
  const damaged =
    (st.length > 0 && st.every((s) => stemCombined(inp, s.key))) ||
    (roots.length > 0 && roots.every((b) => inClash(inp, b.key)));
  return { present, rooted, damaged };
}
