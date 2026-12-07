// @vitest-environment node
import { describe, expect, it } from "vitest";
import { calculateSajuChart, DEFAULT_POLICY, findLocation } from "..";
import { calculateHiddenStems } from "../analysis";
import { calculateRelations } from "../analysis/relations";
import { computed, unavailable } from "../computed";
import { CLASSICAL_CHARTS, BRIDGE_REFERENCE, JOHU_REFERENCE, ROOT_REFERENCE, STEM_ELEMENT_REFERENCE, SAFETY_BASIS } from "../fixtures/judgement-reference";
import { HIDDEN_STEMS_KR, TEN_GOD_TABLE } from "../fixtures/classical-tables";
import { calculateJudgements } from "../judgement";
import { candidateFor, exposuresFor, groupsFor, groupOfGod, rootsFor, review, tenGodOfStem } from "../judgement/context";
import type { JudgementInput } from "../judgement/context";
import { analyzeStrength } from "../judgement/strength";
import { analyzePattern } from "../judgement/pattern";
import { analyzeJohu } from "../judgement/johu";
import { analyzeEokbu } from "../judgement/eokbu";
import { analyzeTonggwan } from "../judgement/tonggwan";
import { analyzeByeongyak } from "../judgement/byeongyak";
import { analyzeUsefulGod, reconcileTheories } from "../judgement/reconcile";
import type { Branch, Pillar, PillarKey, SajuChart, Stem } from "../types";
import type { StrengthLevel, UsefulGodResult } from "../judgement/types";

const keys: PillarKey[] = ["year", "month", "day", "hour"];
const base: [Pillar, Pillar, Pillar, Pillar] = [{ stem: "庚", branch: "申" }, { stem: "戊", branch: "寅" }, { stem: "甲", branch: "寅" }, { stem: "丙", branch: "寅" }];
function input(pillars: [Pillar, Pillar, Pillar, Pillar] = base, unknownHour = false): JudgementInput {
  const p: SajuChart["pillars"] = { year: computed(pillars[0]), month: computed(pillars[1]), day: computed(pillars[2]), hour: unknownHour ? unavailable("TIME_UNKNOWN") : computed(pillars[3]) };
  const hidden = calculateHiddenStems(p, DEFAULT_POLICY);
  const relations = calculateRelations(p);
  if (relations.status !== "computed") throw new Error("Missing relations");
  const entries: JudgementInput["pillars"] = [];
  for (const key of keys) {
    const v = p[key], h = hidden[key];
    if (v.status === "computed" && h.status === "computed") entries.push({ key, pillar: v.value, hidden: h.value });
  }
  const m = hidden.month;
  if (m.status !== "computed") throw new Error("Missing month qi");
  const main = m.value.find((h) => h.role === "정기");
  if (!main) throw new Error("Missing main qi");
  return { pillars: entries, dayStem: pillars[2].stem, relations: relations.value, includesHour: !unknownHour,
    policyVersion: DEFAULT_POLICY.judgement.version,
    month: { branch: pillars[1].branch, mainStem: main.stem, mainGroup: groupOfGod(tenGodOfStem(pillars[2].stem, main.stem)), siryeong: review("검증 규칙 대기"), elapsedDays: computed(2), schedule: [] } };
}
function isolated(day: Stem, branch: Branch): JudgementInput {
  const year: Pillar = { stem: "庚", branch: "申" };
  const month: Pillar = { stem: ["子", "寅", "辰", "午", "申", "戌"].includes(branch) ? "甲" : "乙", branch };
  const dayP: Pillar = { stem: day, branch: ["甲", "丙", "戊", "庚", "壬"].includes(day) ? "子" : "丑" };
  return input([year, month, dayP, { stem: "丙", branch: "寅" }]);
}
const finalReview = { status: "unavailable", reason: "REVIEW_REQUIRED" };

describe("통근: independent 월률분야 matrix (120 distinct stem/branch combinations)", () => {
  for (const f of ROOT_REFERENCE) it(`${f.dayStem} at ${f.branch}: ${f.basis}`, () => {
    const inp = isolated(f.dayStem, f.branch);
    const roots = analyzeStrength(inp).result.roots.filter((r) => r.key === "month");
    expect(roots.map((r) => ({ stem: r.stem, role: r.role }))).toEqual(f.expected);
    expect(roots.map((r) => r.kind)).toEqual(f.expected.map((r) => r.role === "정기" ? "본기근" : "잔기근"));
  });
});

describe("투간: exact hidden stem and visible position, not merely same element", () => {
  for (const branch of ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as Branch[]) {
    const rows = HIDDEN_STEMS_KR[branch];
    if (!rows) throw new Error("Fixture missing");
    for (const raw of rows) {
      const stem = raw.slice(0, 1) as Stem;
      it(`${branch} hidden ${raw} → year exposure at its exact position`, () => {
        const inp = isolated("甲", branch);
        const y = inp.pillars.find((p) => p.key === "year");
        if (!y) throw new Error("Missing year");
        y.pillar = { ...y.pillar, stem };
        const e = exposuresFor(inp).find((v) => v.origin === "month" && v.stem === stem);
        expect(e?.positions).toContain("year");
        expect(e?.positions).not.toContain("day");
      });
    }
  }
  it("甲 day master itself does not count as hidden stem exposure", () => {
    const e = exposuresFor(input()).filter((r) => r.stem === "甲");
    expect(e.map((r) => r.positions)).toEqual([[], [], []]);
  });
});

describe("生剋 roles and classical complete chart evidence", () => {
  it("甲 → 庚 官, 戊 財, 丙 食: correct ten-god groups from published table", () => {
    const inp = input();
    const groups = groupsFor(inp).filter((g) => g.layer === "천간");
    expect(groups.map((g) => [g.stem, g.tenGod, g.group])).toEqual([["庚", "편관", "관성"], ["戊", "편재", "재성"], ["丙", "식신", "식상"]]);
    expect(TEN_GOD_TABLE['甲']?.slice(2, 7)).toEqual(["식신", "상관", "편재", "정재", "편관"]);
  });
  for (const f of CLASSICAL_CHARTS) it(`${f.id}: roots from the quoted full chart, no invented five-level result`, () => {
    const inp = input(f.pillars);
    const s = analyzeStrength(inp);
    const expectedRootPositions = f.id === "qiongtong-jia-yin" ? ["month", "day", "hour"] : [];
    expect(s.result.roots.map((r) => r.key)).toEqual(expectedRootPositions);
    expect(s.result.verdict).toMatchObject(finalReview);
  });
  it("寅 roots preserve all three positions and 冲 flags; no fixed half-weight", () => {
    const roots = analyzeStrength(input()).result.roots;
    expect(roots.map((r) => r.key)).toEqual(["month", "day", "hour"]);
    for (const r of roots) {
      expect(r.relations.some((v) => v.type === "충" && v.members.includes("year") && v.members.includes(r.key))).toBe(true);
      expect(r.action).toMatchObject(finalReview);
    }
  });
  it("same-qi roots do not force high strength when 官殺 also present", () => {
    const r = analyzeStrength(input());
    expect(r.result.roots).toHaveLength(3);
    expect(r.result.groups.filter((g) => g.layer === "천간").map((g) => g.group)).toContain("관성");
    expect(r.result.verdict).toMatchObject(finalReview);
  });
  it("special structure with all supporting visible stems is separately reviewed", () => {
    const f = CLASSICAL_CHARTS.find((v) => v.id === "ziping-four-xin-mao");
    if (!f) throw new Error("Missing source chart");
    const r = analyzeStrength(input(f.pillars));
    expect(r.result.specialReview.length).toBeGreaterThan(0);
    expect(r.result.verdict).toMatchObject(finalReview);
  });
});

describe("格局: source-grounded month qi/exposure, no forced 成敗", () => {
  it("original classical 寅 chart yields 建祿, 戊 財, 丙 食 candidates independently", () => {
    const r = analyzePattern(input());
    expect(r.result.candidates.map((c) => c.name)).toEqual(["건록격", "편재격", "식신격"]);
    expect(r.result.status).toBe("후보");
    expect(r.result.primary).toMatchObject(finalReview);
  });
  it("main qi 甲 and actual siryeong are not equated", () => {
    const r = analyzeStrength(input());
    expect(r.result.month.mainStem).toBe("甲");
    expect(r.result.month.siryeong).toMatchObject(finalReview);
  });
  it("multiple exposed hidden stems preserve exact evidence", () => {
    const p = analyzePattern(input());
    expect(p.result.candidates.map((c) => [c.stem, c.source, c.positions])).toEqual([
      ["甲", "건록", []], ["戊", "여기 투출", ["month"]], ["丙", "중기 투출", ["hour"]],
    ]);
  });
  it("卯 main qi with 甲 day enters 陽刃 candidate, not a final useful god", () => {
    const r = analyzePattern(isolated("甲", "卯"));
    expect(r.result.candidates.map((c) => c.name)).toContain("양인격");
    expect(r.result.primary).toMatchObject(finalReview);
  });
  it("丁 in 寅: 丙 is 劫 not 印; unexposed 甲 cannot force 印格", () => {
    const r = analyzePattern(input([base[0], base[1], { stem: "丁", branch: "卯" }, base[3]]));
    expect(TEN_GOD_TABLE['丁']?.[2]).toBe("겁재");
    expect(r.result.candidates.map((c) => c.name)).toEqual(["상관격"]);
    expect(r.result.status).toBe("후보");
  });
  it("官格 + 傷官 and 印: retain both breaker and rescue evidence, not automatic rescue", () => {
    const r = analyzePattern(input([{ stem: "丁", branch: "卯" }, { stem: "辛", branch: "酉" }, { stem: "甲", branch: "子" }, { stem: "癸", branch: "丑" }]));
    const risk = r.result.risks.find((v) => v.candidate === "정관격");
    expect(risk?.breakers.map((b) => b.tenGod)).toEqual(["상관"]);
    expect(risk?.rescuers.map((b) => b.tenGod)).toEqual(["정인"]);
    expect(risk?.conclusion).toMatchObject(finalReview);
  });
  it("食格 + 梟 present is a review flag, not an automatic broken pattern", () => {
    const r = analyzePattern(input([{ stem: "壬", branch: "子" }, { stem: "丙", branch: "巳" }, { stem: "甲", branch: "寅" }, { stem: "戊", branch: "辰" }]));
    const risk = r.result.risks.find((v) => v.candidate === "식신격");
    expect(risk?.breakers.map((p) => p.tenGod)).toEqual(["편인"]);
    expect(risk?.rescuers.map((p) => p.tenGod)).toEqual(["편재"]);
    expect(r.result.status).not.toBe("파격");
  });
  it("month participating in 三合 is transformation review, not actual transformation", () => {
    const r = analyzePattern(input([{ stem: "庚", branch: "戌" }, { stem: "戊", branch: "寅" }, { stem: "甲", branch: "午" }, { stem: "丙", branch: "寅" }]));
    expect(r.result.status).toBe("변격 검토");
    expect(r.result.primary).toMatchObject(finalReview);
  });
});

describe("real chart integration and missing dependencies", () => {
  const seoul = findLocation("seoul");
  if (!seoul) throw new Error("Missing Seoul");
  const birth = { gender: "female" as const, calendar: "solar" as const, date: { year: 2025, month: 8, day: 24 }, isLeapMonth: false, time: { hour: 0, minute: 20 }, location: seoul };
  it("KASI-referenced pillars pass unchanged into advanced analysis, no samples", () => {
    const chart = calculateSajuChart(birth);
    expect(chart.pillars.year).toMatchObject({ status: "computed", value: { stem: "乙", branch: "巳" } });
    expect(chart.pillars.month).toMatchObject({ status: "computed", value: { stem: "甲", branch: "申" } });
    expect(chart.strength.status).toBe("computed");
    if (chart.strength.status !== "computed" || chart.usefulGod.status !== "computed") throw new Error("Missing report");
    expect(chart.strength.value.result.month.mainStem).toBe("庚");
    expect(chart.strength.value.result.verdict).toMatchObject(finalReview);
    expect(chart.usefulGod.value.result.yong).toMatchObject(finalReview);
  });
  it("records real elapsed days while leaving 30-day siryeong mapping unavailable", () => {
    // KASI fixture: 입추 2025-08-07 14:52 KST. Birth 24th 00:20 KST.
    const chart = calculateSajuChart(birth);
    if (chart.strength.status !== "computed") throw new Error("Missing analysis");
    const m = chart.strength.value.result.month;
    expect(m.elapsedDays.status).toBe("computed");
    if (m.elapsedDays.status !== "computed") throw new Error("Missing elapsed time");
    // The existing solar-term suite verifies astronomy against KASI at ±1 minute.
    const kasiElapsed = 16 + (9 * 60 + 28) / 1440;
    expect(Math.abs(m.elapsedDays.value - kasiElapsed) * 1440).toBeLessThanOrEqual(1);
    expect(m.siryeong).toMatchObject(finalReview);
    expect(m.schedule.map((s) => [s.stem, s.fromDay, s.toDay])).toEqual([["戊", 0, 7], ["壬", 7, 14], ["庚", 14, 30]]);
  });
  it("birth-time unknown: no hour or exact elapsed time and no final judgement", () => {
    const c = calculateSajuChart({ ...birth, time: null });
    if (c.strength.status !== "computed") throw new Error("Missing partial evidence");
    expect(c.strength.value.result.month.elapsedDays).toMatchObject({ status: "unavailable", reason: "TIME_UNKNOWN" });
    expect(c.strength.value.result.roots.some((r) => r.key === "hour")).toBe(false);
    expect(c.strength.value.result.verdict).toMatchObject(finalReview);
  });
  it("unknown time on 입춘 blocks all advanced chart judgements", () => {
    const c = calculateSajuChart({ ...birth, date: { year: 2025, month: 2, day: 3 }, time: null });
    for (const v of [c.strength, c.pattern, c.usefulGod]) expect(v).toMatchObject({ status: "unavailable", reason: "DEPENDENCY_UNAVAILABLE" });
  });
  it("unknown hidden-stem table blocks judgement rather than replacing source data", () => {
    const c = calculateSajuChart(birth, { hiddenStemsTable: "unverified-table" });
    for (const v of [c.strength, c.pattern, c.usefulGod]) expect(v).toMatchObject({ status: "unavailable", reason: "DEPENDENCY_UNAVAILABLE" });
  });
  it("records the fixed theory and review policies in every chart", () => {
    const c = calculateSajuChart(birth);
    expect(c.meta.policy.judgement).toEqual({ version: "evidence-review-v1", strength: "month-roots-exposure-relations", pattern: "ziping-zhenquan", usefulGod: "independent-four-theories", johu: "qiongtong-baojian-partial", siryeong: "review-required", relationAction: "review-required", final: "review-required" });
    if (c.strength.status !== "computed") throw new Error("Missing analysis");
    expect(c.strength.value.policyVersion).toBe(`${c.meta.policy.policyVersion} / evidence-review-v1`);
  });
});

describe("四用神: independent theory requirements", () => {
  for (const f of JOHU_REFERENCE) it(`調候 ${f.day}${f.month}: ${f.quote}`, () => {
    const r = analyzeJohu(isolated(f.day, f.month));
    expect(r.result.candidates.flatMap((c) => c.stems)).toEqual(f.expected);
    expect(r.result.needed).toMatchObject(finalReview);
  });
  it("甲寅 癸 absent must remain absent, not filled into chart", () => {
    const r = analyzeJohu(input()).result.candidates.find((c) => c.stems.includes("癸"));
    expect(r?.presence.visible).toEqual([]);
    expect(r?.presence.hidden).toEqual([]);
    expect(r?.presence.exposed).toEqual([]);
  });
  it("甲寅 丙 present with roots still is not automatically effective under clashes", () => {
    const c = analyzeJohu(input()).result.candidates.find((v) => v.stems.includes("丙"));
    expect(c?.presence.visible).toEqual(["hour"]);
    expect(c?.presence.exposed).toEqual(["hour"]);
    expect(c?.presence.roots.map((r) => r.key)).toEqual(["month", "day", "hour"]);
    expect(c?.presence.action).toMatchObject(finalReview);
  });
  it("winter 未validated 甲子 does not get 火 by a season shortcut", () => {
    const r = analyzeJohu(isolated("甲", "子"));
    expect(r.result.candidates).toEqual([]);
    expect(r.result.needed).toMatchObject(finalReview);
  });
  it("summer 未validated 丙午 does not get 水 by a season shortcut", () => {
    expect(analyzeJohu(isolated("丙", "午")).result.candidates).toEqual([]);
  });
  for (const level of ["태강", "신강", "중화", "신약", "태약"] as StrengthLevel[]) it(`抑扶 confirmed input ${level}: directions stipulated by user, not recomputed`, () => {
    const inp = input(), s = analyzeStrength(inp).result;
    const r = analyzeEokbu(inp, { ...s, verdict: computed(level) });
    // Independent expected directions from command §4B, applied to a 甲 day master.
    const expected = level === "신강" || level === "태강" ? ["fire", "earth", "metal"] : level === "신약" || level === "태약" ? ["wood", "water"] : [];
    expect(r.result.candidates.map((c) => c.element)).toEqual(expected);
    if (level === "중화") expect(r.result.needed).toMatchObject(finalReview);
  });
  it("抑扶 cannot choose a direction from unverified strength", () => {
    const inp = input();
    expect(analyzeEokbu(inp, analyzeStrength(inp).result).result.candidates).toEqual([]);
  });
  for (const f of BRIDGE_REFERENCE) it(`通關 ${f.reason}: candidate requires real opposing visible elements`, () => {
    const inp = input([{ stem: f.a, branch: "子" }, { stem: f.b, branch: "辰" }, { stem: f.a, branch: "寅" }, { stem: f.b, branch: "午" }]);
    const t = analyzeTonggwan(inp);
    expect(t.result.candidates.map((c) => c.element)).toContain(f.bridge);
    expect(t.result.needed).toMatchObject(finalReview);
  });
  it("no two opposed visible elements: no fabricated 通關 candidate", () => {
    const f = CLASSICAL_CHARTS.find((v) => v.id === "ziping-four-bing-shen");
    if (!f) throw new Error("Missing fixture");
    expect(analyzeTonggwan(input(f.pillars)).result.candidates).toEqual([]);
  });
  it("病藥 defines concrete 格 risk before choosing a remedy", () => {
    const inp = input([{ stem: "丁", branch: "卯" }, { stem: "辛", branch: "酉" }, { stem: "甲", branch: "子" }, { stem: "癸", branch: "丑" }]);
    const r = analyzeByeongyak(inp, analyzePattern(inp).result);
    expect(r.result.candidates.map((c) => c.stems)).toEqual([["癸"]]);
    expect(r.result.needed).toMatchObject(finalReview);
  });
  it("without a defined disease, no suppressant of most numerous element is assigned", () => {
    const inp = input();
    expect(analyzeByeongyak(inp, analyzePattern(inp).result).result.candidates).toEqual([]);
  });
});

describe(`integrated safety: ${SAFETY_BASIS}`, () => {
  it("four independent results survive reconciliation unchanged", () => {
    const inp = input(), s = analyzeStrength(inp).result, p = analyzePattern(inp).result;
    const theories: UsefulGodResult["theories"] = { johu: analyzeJohu(inp), eokbu: analyzeEokbu(inp, { ...s, verdict: computed("신강") }), tonggwan: analyzeTonggwan(inp), byeongyak: analyzeByeongyak(inp, p) };
    const r = reconcileTheories(inp, theories);
    expect(r.result.theories).toEqual(theories);
    expect(r.result.conflicts.length).toBeGreaterThan(0);
    expect(r.result.yong).toMatchObject(finalReview);
  });
  it("matching or majority candidates do not decide a final yong", () => {
    const inp = input();
    const t = analyzeJohu(inp);
    const r = reconcileTheories(inp, { johu: t, eokbu: { ...t, result: { ...t.result, theory: "억부" } }, tonggwan: { ...t, result: { ...t.result, theory: "통관" } }, byeongyak: { ...t, result: { ...t.result, theory: "병약" } } });
    expect(r.result.conflicts).toEqual([]);
    expect(r.result.yong).toMatchObject(finalReview);
  });
  it("yong, auxiliary, hee, gi and gu remain separate unavailable values", () => {
    const inp = input();
    const r = analyzeUsefulGod(inp, analyzeStrength(inp).result, analyzePattern(inp).result).result;
    for (const v of [r.yong, r.aux, r.hee, r.gi, r.gu]) expect(v).toMatchObject(finalReview);
    expect(r.mode).toBe("복합·판정 유보");
  });
  it("unknown hour is omitted from every root/exposure/candidate and kept under review", () => {
    const inp = input(base, true), s = analyzeStrength(inp), p = analyzePattern(inp);
    const y = analyzeUsefulGod(inp, s.result, p.result);
    expect(s.result.roots.some((r) => r.key === "hour")).toBe(false);
    expect(s.result.exposures.some((e) => e.positions.includes("hour") || e.origin === "hour")).toBe(false);
    for (const t of Object.values(y.result.theories)) {
      expect(t.reviewNeeded.some((v) => v.includes("시주"))).toBe(true);
      for (const c of t.result.candidates) expect(c.presence.visible).not.toContain("hour");
    }
  });
  it("all envelopes record theory, policy, uncertainty, evidence and pending reviews", () => {
    const inp = input(), s = analyzeStrength(inp), p = analyzePattern(inp), y = analyzeUsefulGod(inp, s.result, p.result);
    for (const v of [s, p, y, ...Object.values(y.result.theories)]) {
      expect(v.policyVersion).toBe("evidence-review-v1");
      expect(v.uncertainty).toBe("높음");
      expect(v.factors.length).toBeGreaterThan(0);
      expect(v.sources.length).toBeGreaterThan(0);
      expect(v.reviewNeeded.length).toBeGreaterThan(0);
    }
  });
  it("candidate with only hidden qi is reported as hidden, not absent or exposed", () => {
    const c = candidateFor(input(), "water", "test", "table", ["壬"]);
    expect(c.presence.visible).toEqual([]);
    expect(c.presence.hidden).toEqual(["year"]);
    expect(c.presence.exposed).toEqual([]);
  });
});
