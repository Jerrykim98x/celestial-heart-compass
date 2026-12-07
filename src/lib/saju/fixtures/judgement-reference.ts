import type { Branch, FiveElement, Pillar, Stem } from "../types";
import { HIDDEN_STEMS_KR } from "./classical-tables";

/**
 * Reference fixtures, never generated from engine output.
 * Root/exposure matrices test only structural table facts, NOT fabricated strength verdicts.
 * Existing HIDDEN_STEMS_KR is the independent transcription of the user's selected 국내 통용 월률분야.
 * These unit combinations are isolated symbolic inputs, not claims of historical birth charts.
 */
export const STEM_ELEMENT_REFERENCE: Record<Stem, FiveElement> = {
  甲: "wood", 乙: "wood", 丙: "fire", 丁: "fire", 戊: "earth", 己: "earth", 庚: "metal", 辛: "metal", 壬: "water", 癸: "water",
};
export const BRANCH_REFERENCE: Branch[] = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
export const STEM_REFERENCE = Object.keys(STEM_ELEMENT_REFERENCE) as Stem[];
export const ROOT_REFERENCE = STEM_REFERENCE.flatMap((dayStem) => BRANCH_REFERENCE.map((branch) => {
  const entries = HIDDEN_STEMS_KR[branch];
  if (!entries) throw new Error("Missing reference branch");
  const expected = entries.map((raw, i) => {
    const stem = raw.slice(0, 1) as Stem;
    return { stem, role: i === entries.length - 1 ? "정기" as const : i === 0 ? "여기" as const : "중기" as const };
  }).filter((h) => STEM_ELEMENT_REFERENCE[h.stem] === STEM_ELEMENT_REFERENCE[dayStem]);
  return { dayStem, branch, expected, basis: `국내 통용 월률분야 ${branch}: ${entries.join("·")} / 일간 ${dayStem} 동기 오행` };
}));

/** Complete classical charts reproduced literally; no five-level or yong verdict is invented. */
export const CLASSICAL_CHARTS: { id: string; pillars: [Pillar, Pillar, Pillar, Pillar]; source: string; quote: string }[] = [
  { id: "qiongtong-jia-yin", pillars: [{ stem: "庚", branch: "申" }, { stem: "戊", branch: "寅" }, { stem: "甲", branch: "寅" }, { stem: "丙", branch: "寅" }],
    source: "https://zh.wikisource.org/zh-hant/%E7%A9%B7%E9%80%9A%E5%AE%9D%E9%89%B4", quote: "若庚申、戊寅、甲寅、丙寅" },
  { id: "ziping-four-xin-mao", pillars: [{ stem: "辛", branch: "卯" }, { stem: "辛", branch: "卯" }, { stem: "辛", branch: "卯" }, { stem: "辛", branch: "卯" }],
    source: "https://tianjihq.com/zh-CN/learn/books/ziping-zhenquan-pingzhu/17", quote: "譬如四辛卯，金不通根，四丙申，火不通根，雖天元氣，仍作弱論" },
  { id: "ziping-four-bing-shen", pillars: [{ stem: "丙", branch: "申" }, { stem: "丙", branch: "申" }, { stem: "丙", branch: "申" }, { stem: "丙", branch: "申" }],
    source: "https://tianjihq.com/zh-CN/learn/books/ziping-zhenquan-pingzhu/17", quote: "譬如四辛卯，金不通根，四丙申，火不通根，雖天元氣，仍作弱論" },
];

/** Exact clauses transcribed from the fetched public texts; candidates, not final judgement claims. */
export const JOHU_REFERENCE = [
  { day: "甲" as const, month: "寅" as const, expected: ["丙", "癸"] as Stem[], quote: "正月甲木，初春尚有餘寒，得丙癸逢" },
  { day: "甲" as const, month: "卯" as const, expected: ["庚"] as Stem[], quote: "二月甲木，庚金得所，名陽刃駕殺" },
];

/** User's uploaded development command, §4C; each row is a candidate starting point, not a mandate. */
export const BRIDGE_REFERENCE = [
  { a: "甲" as Stem, b: "戊" as Stem, bridge: "fire" as FiveElement, reason: "목과 토의 대립: 화" },
  { a: "戊" as Stem, b: "壬" as Stem, bridge: "metal" as FiveElement, reason: "토와 수의 대립: 금" },
  { a: "壬" as Stem, b: "丙" as Stem, bridge: "wood" as FiveElement, reason: "수와 화의 대립: 목" },
  { a: "丙" as Stem, b: "庚" as Stem, bridge: "earth" as FiveElement, reason: "화와 금의 대립: 토" },
  { a: "庚" as Stem, b: "甲" as Stem, bridge: "water" as FiveElement, reason: "금과 목의 대립: 수" },
];

/** User command §2/§5/§9: ambiguous final judgements must remain pending, no fixed score or votes. */
export const SAFETY_BASIS = "명령서 §2 단순 개수·고정 점수 금지 / §5 다수결·강제 용신 금지 / §9 모호한 규칙은 정책 분리·판정 보류";
