import { notImplemented } from "../computed";
import type { SajuPolicy } from "../policy";
import { HIDDEN_STEM_TABLES } from "../tables/hidden-stems";
import type { Computed, HiddenStemEntry, Pillar, PillarKey, SajuChart } from "../types";

type Pillars = Record<PillarKey, Computed<Pillar>>;

/** 지장간 — needs computed pillars and a "ready" table version. */
export function calculateHiddenStems(pillars: Pillars, policy: SajuPolicy): SajuChart["hiddenStems"] {
  const table = HIDDEN_STEM_TABLES[policy.hiddenStemsTable];
  const one = (key: PillarKey): Computed<HiddenStemEntry[]> => {
    const p = pillars[key];
    if (p.status === "unavailable") return p;
    if (!table || table.status !== "ready") return notImplemented(`지장간 표 ${policy.hiddenStemsTable}`);
    return notImplemented("지장간");
  };
  return { year: one("year"), month: one("month"), day: one("day"), hour: one("hour") };
}

/** 십성, 오행, 합충형파해, 신강신약, 격국, 용희신 — next milestones. */
export function calculateAnalysis(pillars: Pillars) {
  const fromPillar = (key: PillarKey) => (pillars[key].status === "unavailable" ? pillars[key] : notImplemented("십성"));
  return {
    tenGods: {
      year: fromPillar("year"),
      month: fromPillar("month"),
      day: fromPillar("day"),
      hour: fromPillar("hour"),
    } as SajuChart["tenGods"],
    elements: notImplemented("오행 분포") as SajuChart["elements"],
    relations: notImplemented("합충형파해") as SajuChart["relations"],
    strength: notImplemented("신강신약") as SajuChart["strength"],
    pattern: notImplemented("격국") as SajuChart["pattern"],
    usefulGod: notImplemented("용희신") as SajuChart["usefulGod"],
  };
}
