import { computed, unavailable } from "../computed";
import { BRANCH_RELATIONS, STEM_COMBINATIONS } from "../tables/relations";
import type { Computed, Pillar, PillarKey, Relation, SajuChart } from "../types";

const KEYS: PillarKey[] = ["year", "month", "day", "hour"];
type Entry = { key: PillarKey; pillar: Pillar };

/** All pillar positions participate; repeated glyphs keep distinct positions.
 * Unknown hour alone is omitted. Other missing pillars block the result.
 */
export function calculateRelations(pillars: SajuChart["pillars"]): Computed<Relation[]> {
  const entries: Entry[] = [];
  for (const key of KEYS) {
    const p = pillars[key];
    if (p.status === "computed") entries.push({ key, pillar: p.value });
    else if (!(key === "hour" && p.status === "unavailable" && p.reason === "TIME_UNKNOWN")) {
      return unavailable("DEPENDENCY_UNAVAILABLE", "확정하지 못한 기둥이 있어 합충형파해를 판단하지 않습니다.");
    }
  }
  const result: Relation[] = [];
  const matches = (actual: readonly string[], expected: readonly string[]) =>
    [...actual].sort().join("") === [...expected].sort().join("");
  const inspect = (group: Entry[]) => {
    const members = group.map((e) => e.key);
    if (group.length === 2 && STEM_COMBINATIONS.some((pair) => matches(group.map((e) => e.pillar.stem), pair))) {
      result.push({ type: "천간합", members, note: "천간 오합 배합 일치 · 합화 미판정" });
    }
    for (const rule of BRANCH_RELATIONS) {
      if (rule.symbols.length === group.length && matches(group.map((e) => e.pillar.branch), rule.symbols)) {
        result.push({ type: rule.type, members, note: rule.note });
      }
    }
  };
  for (const [i, a] of entries.entries()) {
    for (const [j, b] of entries.entries()) {
      if (j <= i) continue;
      inspect([a, b]);
      for (const [k, c] of entries.entries()) if (k > j) inspect([a, b, c]);
    }
  }
  return computed(result, [
    "합충형파해 relations-v1: 원국 모든 기둥 위치의 배합을 대조; 중복 관계 유지; 길흉·합화 미판정",
    "삼합·방합은 세 글자 완비만 기록; 삼형은 두 글자 관계와 세 글자 완비를 구분; 辰午酉亥 반복만 자형",
    entries.length === 3 ? "출생시간 미상: 시주 제외, 연·월·일주 범위만 계산" : "연·월·일·시주 전체 범위 계산",
  ]);
}