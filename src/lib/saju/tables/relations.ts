import type { Branch, Relation, Stem } from "../types";

/** Standard symbolic relationships, not a judgement of 合化 or auspiciousness.
 * Reference: https://sajuguide.com/zh-hans/learn/combinations-and-clashes/
 * Pairwise 刑 convention: https://www.lifeaplugin.com/course/09-branch-clashes/
 */
export const STEM_COMBINATIONS: readonly (readonly [Stem, Stem])[] = [
  ["甲", "己"], ["乙", "庚"], ["丙", "辛"], ["丁", "壬"], ["戊", "癸"],
];
export interface BranchRelationRule {
  type: Relation["type"];
  symbols: readonly Branch[];
  note: string;
}
const rules = (type: Relation["type"], pairs: readonly (readonly Branch[])[], note: string): BranchRelationRule[] =>
  pairs.map((symbols) => ({ type, symbols, note }));

export const BRANCH_RELATIONS: readonly BranchRelationRule[] = [
  ...rules("육합", [["子", "丑"], ["寅", "亥"], ["卯", "戌"], ["辰", "酉"], ["巳", "申"], ["午", "未"]], "육합 배합 일치 · 합화 미판정"),
  ...rules("충", [["子", "午"], ["丑", "未"], ["寅", "申"], ["卯", "酉"], ["辰", "戌"], ["巳", "亥"]], "지지 육충 배합 일치"),
  ...rules("파", [["子", "酉"], ["卯", "午"], ["辰", "丑"], ["未", "戌"], ["寅", "亥"], ["巳", "申"]], "지지 육파 배합 일치"),
  ...rules("해", [["子", "未"], ["丑", "午"], ["寅", "巳"], ["卯", "辰"], ["申", "亥"], ["酉", "戌"]], "지지 육해 배합 일치"),
  ...rules("형", [["子", "卯"]], "자묘형"),
  ...rules("형", [["寅", "巳"], ["巳", "申"], ["寅", "申"], ["丑", "戌"], ["戌", "未"], ["丑", "未"]], "삼형 구성의 두 지지 · 두 글자도 형으로 기록"),
  ...rules("형", [["辰", "辰"], ["午", "午"], ["酉", "酉"], ["亥", "亥"]], "자형 · 서로 다른 기둥에 같은 지지 반복"),
  ...rules("형", [["寅", "巳", "申"], ["丑", "戌", "未"]], "삼형 세 지지 모두 존재"),
  ...rules("삼합", [["申", "子", "辰"], ["亥", "卯", "未"], ["寅", "午", "戌"], ["巳", "酉", "丑"]], "삼합 세 지지 모두 존재 · 합화 미판정"),
  ...rules("방합", [["寅", "卯", "辰"], ["巳", "午", "未"], ["申", "酉", "戌"], ["亥", "子", "丑"]], "방합 세 지지 모두 존재 · 합화 미판정"),
];