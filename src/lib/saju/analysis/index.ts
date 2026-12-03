import { computed, notImplemented, unavailable } from "../computed";
import type { SajuPolicy } from "../policy";
import { BRANCHES } from "../tables/branches";
import { HIDDEN_STEM_TABLES } from "../tables/hidden-stems";
import { STEMS } from "../tables/stems";
import type { Computed, FiveElement, HiddenStemEntry, Pillar, PillarKey, SajuChart, Stem, TenGod, YinYang } from "../types";
import { calculateRelations } from "./relations";

type Pillars = Record<PillarKey, Computed<Pillar>>;
const KEYS: PillarKey[] = ["year", "month", "day", "hour"];
const CYCLE: FiveElement[] = ["wood", "fire", "earth", "metal", "water"];

const stemInfo = (s: Stem) => STEMS.find((x) => x.char === s)!;

/** 십성 from the day master to another (element, yin/yang). 생극 order: 木→火→土→金→水. */
export function tenGodOf(dayMaster: Stem, element: FiveElement, yinYang: YinYang): TenGod {
  const dm = stemInfo(dayMaster);
  const diff = (CYCLE.indexOf(element) - CYCLE.indexOf(dm.element) + 5) % 5;
  const same = dm.yinYang === yinYang;
  const pair: [TenGod, TenGod][] = [
    ["비견", "겁재"], // same element
    ["식신", "상관"], // I produce
    ["편재", "정재"], // I control
    ["편관", "정관"], // controls me
    ["편인", "정인"], // produces me
  ];
  return pair[diff]![same ? 0 : 1];
}

/** 지장간 from the policy's versioned table. */
export function calculateHiddenStems(pillars: Pillars, policy: SajuPolicy): SajuChart["hiddenStems"] {
  const table = HIDDEN_STEM_TABLES[policy.hiddenStemsTable];
  const one = (key: PillarKey): Computed<HiddenStemEntry[]> => {
    const p = pillars[key];
    if (p.status !== "computed") return p.status === "unavailable" ? p : unavailable("DEPENDENCY_UNAVAILABLE");
    if (!table || table.status !== "ready") return notImplemented(`지장간 표 ${policy.hiddenStemsTable}`);
    const entries = table.entries[p.value.branch];
    if (!entries) return notImplemented(`지장간 ${p.value.branch}`);
    return computed(entries, [`지장간: ${table.label} (${table.source})`]);
  };
  return { year: one("year"), month: one("month"), day: one("day"), hour: one("hour") };
}

/** 십성·오행 분포·합충형파해. Strength and interpretive judgements remain unavailable. */
export function calculateAnalysis(pillars: Pillars) {
  const day = pillars.day;
  const tenGods = Object.fromEntries(
    KEYS.map((key) => {
      const p = pillars[key];
      if (p.status !== "computed") return [key, p.status === "unavailable" ? p : unavailable("DEPENDENCY_UNAVAILABLE")];
      if (day.status !== "computed") return [key, unavailable("DEPENDENCY_UNAVAILABLE", "일주를 확정하지 못해 십성을 계산하지 않습니다.")];
      const dm = day.value.stem;
      const s = stemInfo(p.value.stem);
      const b = BRANCHES.find((x) => x.char === p.value.branch)!;
      return [
        key,
        computed(
          {
            stem: key === "day" ? ("일원" as const) : tenGodOf(dm, s.element, s.yinYang),
            branch: tenGodOf(dm, b.element, b.yinYangUse),
          },
          ["십성: 일간 기준 생극·음양 (지지는 용(用) 음양: 子·午 음, 巳·亥 양)"],
        ),
      ];
    }),
  ) as SajuChart["tenGods"];

  let elements: SajuChart["elements"];
  const core = (["year", "month", "day"] as const).every((k) => pillars[k].status === "computed");
  if (!core) {
    elements = unavailable("DEPENDENCY_UNAVAILABLE", "연·월·일주가 모두 확정되어야 오행 분포를 계산합니다.");
  } else {
    const counts: Record<FiveElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    let includesHour = false;
    for (const k of KEYS) {
      const p = pillars[k];
      if (p.status !== "computed") continue;
      if (k === "hour") includesHour = true;
      counts[stemInfo(p.value.stem).element] += 1;
      counts[BRANCHES.find((x) => x.char === p.value.branch)!.element] += 1;
    }
    elements = computed({ counts, includesHour }, [
      `오행 분포: 천간·지지 본기 오행 ${includesHour ? 8 : 6}글자 개수 (지장간 가중치 없음)`,
    ]);
  }

  return {
    tenGods,
    elements,
    relations: calculateRelations(pillars),
    strength: notImplemented("신강신약") as SajuChart["strength"],
    pattern: notImplemented("격국") as SajuChart["pattern"],
    usefulGod: notImplemented("용희신") as SajuChart["usefulGod"],
  };
}
