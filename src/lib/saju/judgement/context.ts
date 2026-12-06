import { computed, unavailable } from "../computed";
import { tenGodOf } from "../analysis/ten-god";
import { STEMS } from "../tables/stems";
import type { Computed, FiveElement, HiddenStemEntry, Pillar, PillarKey, Relation, Stem } from "../types";
import type { ExposureEvidence, GroupEvidence, Judgement, MonthEvidence, RootEvidence, TenGodGroup, YongCandidate } from "./types";

export const CYCLE = ["wood", "fire", "earth", "metal", "water"] as const;
export const EL_KO: Record<FiveElement, string> = { wood: "목", fire: "화", earth: "토", metal: "금", water: "수" };
export const KEYS: PillarKey[] = ["year", "month", "day", "hour"];
export const KEY_KO: Record<PillarKey, string> = { year: "연주", month: "월주", day: "일주", hour: "시주" };
export const SOURCE = {
  strength: { title: "자평진전 · 論十干得時不旺失時不弱", url: "https://www.donglishuzhai.net/chapter/3719.html" },
  pattern: { title: "자평진전 · 論用神變化", url: "https://wuguo.org/read/739/32778" },
  principle: { title: "자평진전 · 論用神", url: "https://changxianyi.com/guji/ziping/wz-20260914/chapter-009/" },
  johu: { title: "궁통보감 · 論甲木", url: "https://zh.wikisource.org/zh-hant/%E7%A9%B7%E9%80%9A%E5%AE%9D%E9%89%B4" },
};
export interface JudgementInput {
  pillars: { key: PillarKey; pillar: Pillar; hidden: HiddenStemEntry[] }[];
  dayStem: Stem;
  relations: Relation[];
  month: MonthEvidence;
  policyVersion: string;
  includesHour: boolean;
}
export const review = <T>(detail: string): Computed<T> => unavailable("REVIEW_REQUIRED", detail);
export function stemInfo(stem: Stem) {
  const info = STEMS.find((s) => s.char === stem);
  if (!info) throw new Error(`Invalid stem: ${stem}`);
  return info;
}
export const stemEl = (s: Stem) => stemInfo(s).element;
export function tenGodOfStem(day: Stem, other: Stem): GroupEvidence["tenGod"] {
  const b = stemInfo(other);
  return tenGodOf(day, b.element, b.yinYang);
}
export const groupOfGod = (god: GroupEvidence["tenGod"]): TenGodGroup => {
  if (god === "비견" || god === "겁재") return "비겁";
  if (god === "식신" || god === "상관") return "식상";
  if (god === "편재" || god === "정재") return "재성";
  if (god === "편관" || god === "정관") return "관성";
  return "인성";
};
export function envelope<T>(inp: JudgementInput, result: T, theory: string, factors: Judgement<T>["factors"], reviews: string[], sources: Judgement<T>["sources"]): Judgement<T> {
  return { result, theory, policyVersion: inp.policyVersion, uncertainty: "높음", factors,
    reviewNeeded: [...new Set([...reviews, ...(!inp.includesHour ? ["출생시간 미상: 시주를 제외한 부분 분석이며 전체 명식 판정은 보류합니다."] : [])])], sources };
}
export function rootsFor(inp: JudgementInput, element: FiveElement): RootEvidence[] {
  return inp.pillars.flatMap(({ key, pillar, hidden }) => hidden.filter((h) => stemEl(h.stem) === element).map((h) => ({
    key, branch: pillar.branch, stem: h.stem, role: h.role,
    kind: h.role === "정기" ? "본기근" as const : "잔기근" as const,
    relations: inp.relations.filter((r) => r.type !== "천간합" && r.members.includes(key)),
    action: review<"유효" | "약화" | "소멸">("통근의 존재와 위치는 확인했습니다. 합충의 작용력·근의 소멸은 배합만으로 확정하지 않습니다."),
  })));
}
export function exposuresFor(inp: JudgementInput): ExposureEvidence[] {
  return inp.pillars.flatMap(({ key, hidden }) => hidden.map((h) => {
    const positions = inp.pillars.filter((p) => p.key !== "day" && p.pillar.stem === h.stem).map((p) => p.key);
    return { origin: key, stem: h.stem, role: h.role, positions,
      relations: inp.relations.filter((r) => r.type === "천간합" && r.members.some((p) => positions.includes(p))) };
  }));
}
export function groupsFor(inp: JudgementInput): GroupEvidence[] {
  return inp.pillars.flatMap(({ key, pillar, hidden }) => [
    ...(key === "day" ? [] : [{ key, stem: pillar.stem, layer: "천간" as const, tenGod: tenGodOfStem(inp.dayStem, pillar.stem), group: groupOfGod(tenGodOfStem(inp.dayStem, pillar.stem)) }]),
    ...hidden.map((h) => ({ key, stem: h.stem, layer: "지장간" as const, tenGod: tenGodOfStem(inp.dayStem, h.stem), group: groupOfGod(tenGodOfStem(inp.dayStem, h.stem)) })),
  ]);
}
export function candidateFor(inp: JudgementInput, element: FiveElement, problem: string, source: string, stems: Stem[] = []): YongCandidate {
  const match = (s: Stem) => stemEl(s) === element && (stems.length === 0 || stems.includes(s));
  const visible = inp.pillars.filter((p) => match(p.pillar.stem)).map((p) => p.key);
  const hidden = inp.pillars.filter((p) => p.hidden.some((h) => match(h.stem))).map((p) => p.key);
  const exposed = inp.pillars.filter((p) => p.key !== "day" && match(p.pillar.stem) && inp.pillars.some((b) => b.hidden.some((h) => h.stem === p.pillar.stem))).map((p) => p.key);
  return { element, stems, role: "검토 후보", problem, source, presence: { visible, hidden, exposed,
    roots: rootsFor(inp, element), relations: inp.relations.filter((r) => r.members.some((p) => (r.type === "천간합" ? visible : hidden).includes(p))),
    action: review("후보의 존재·통근·투간은 확인했습니다. 실제 작용력과 합화·손상 여부는 미확정입니다."),
  } };
}
export function elementFromGroup(dm: FiveElement, group: TenGodGroup): FiveElement {
  const order: TenGodGroup[] = ["비겁", "식상", "재성", "관성", "인성"];
  const el = CYCLE[(CYCLE.indexOf(dm) + order.indexOf(group)) % 5];
  if (!el) throw new Error("Invalid group");
  return el;
}
export function inactiveTheory<T>(result: T): Computed<T> { return computed(result); }
