import { STEMS } from "../tables/stems";
import type { FiveElement, Stem, TenGod, YinYang } from "../types";

const CYCLE: FiveElement[] = ["wood", "fire", "earth", "metal", "water"];
const PAIRS: readonly (readonly [TenGod, TenGod])[] = [
  ["비견", "겁재"], ["식신", "상관"], ["편재", "정재"], ["편관", "정관"], ["편인", "정인"],
];
/** Shared deterministic 십성 calculation; same rule for pillar and judgement evidence. */
export function tenGodOf(dayMaster: Stem, element: FiveElement, yinYang: YinYang): TenGod {
  const dm = STEMS.find((s) => s.char === dayMaster);
  if (!dm) throw new Error("Invalid day master");
  const pair = PAIRS[(CYCLE.indexOf(element) - CYCLE.indexOf(dm.element) + 5) % 5];
  if (!pair) throw new Error("Invalid element cycle");
  return pair[dm.yinYang === yinYang ? 0 : 1];
}