import { EL_KO, RULES, elementWeights, groupOf, inClash, stemCombined, stemEl, branchEl } from "./context";
import type { JudgementInput } from "./context";
import type { Factor, Judgement, StrengthLevel, StrengthResult, TenGodGroup, Uncertainty } from "./types";

const SUPPORT: TenGodGroup[] = ["비겁", "인성"];
const ROLE_ORDER = { 정기: 0, 중기: 1, 여기: 2 } as const;

/**
 * 신강신약 (judgement-v1). Core = 득령 + 통근; 생조/설기/제극 share is auxiliary only.
 * Extreme one-sided structures are sent to 특수격 review instead of a verdict.
 */
export function analyzeStrength(inp: JudgementInput): Judgement<StrengthResult> {
  const dmEl = stemEl(inp.dayStem);
  const factors: Factor[] = [];
  const review: string[] = [];
  const month = inp.branches.find((b) => b.key === "month")!;

  // 1) 득령 — 사령 우선, 없으면 월지 본기
  const bonEl = branchEl(month.branch);
  const ruleEl = inp.siryeong ? stemEl(inp.siryeong) : bonEl;
  const deukryeong = SUPPORT.includes(groupOf(dmEl, ruleEl));
  factors.push({
    label: "득령",
    finding: deukryeong ? "득령" : "실령",
    detail: `월지 ${month.branch} 본기 ${EL_KO[bonEl]}(${groupOf(dmEl, bonEl)}) · 사령 ${inp.siryeong ? `${inp.siryeong} ${EL_KO[ruleEl]}(${groupOf(dmEl, ruleEl)})` : "미확정"} — ${inp.siryeongNote}`,
  });
  if (!inp.siryeong) review.push("사령을 확정하지 못해 월지 본기로 득령을 판단했습니다.");
  if (inClash(inp, "month")) review.push("월지가 충을 받아 월령의 작용력이 약해졌을 수 있습니다.");

  // 2) 통근 — 지장간 속 일간과 같은 오행, 역할·위치 가중
  const roots: string[] = [];
  let rootScore = 0;
  for (const b of inp.branches) {
    for (const h of [...b.hidden].sort((a, c) => ROLE_ORDER[a.role] - ROLE_ORDER[c.role])) {
      if (stemEl(h.stem) !== dmEl) continue;
      const clash = inClash(inp, b.key);
      const s = RULES.roleWeight[h.role] * RULES.positionWeight[b.key] * (clash ? RULES.clashFactor : 1);
      rootScore += s;
      roots.push(`${b.branch}(${b.key}) ${h.stem} ${h.role}${clash ? " · 충" : ""}`);
    }
  }
  const rootLevel = rootScore >= 1 ? "강" : rootScore >= 0.5 ? "중" : rootScore > 0 ? "약" : "무";
  factors.push({ label: "통근", finding: `${rootLevel} (${rootScore.toFixed(2)})`, detail: roots.join(" / ") || "지장간에 일간 오행 없음" });

  // 3) 투간 — 근이 있는 생조 천간
  const rootedHelpers = inp.stems.filter(
    (s) => SUPPORT.includes(groupOf(dmEl, stemEl(s.stem))) && inp.branches.some((b) => b.hidden.some((h) => stemEl(h.stem) === stemEl(s.stem))),
  );
  factors.push({
    label: "투간",
    finding: rootedHelpers.length ? `생조 천간 ${rootedHelpers.length}개 투간·유근` : "유근 생조 천간 없음",
    detail: rootedHelpers.map((s) => `${s.stem}(${s.key})`).join(", ") || undefined,
  });

  // 4–6) 생조·설기·제극 (보조 수치)
  const w = elementWeights(inp);
  const groups: Record<TenGodGroup, number> = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  for (const [e, v] of Object.entries(w) as [keyof typeof w, number][]) groups[groupOf(dmEl, e)] += v;
  const support = groups.비겁 + groups.인성;
  const total = support + groups.식상 + groups.재성 + groups.관성;
  const supportShare = total ? support / total : 0;
  factors.push({ label: "생조", finding: `비겁 ${groups.비겁.toFixed(1)} · 인성 ${groups.인성.toFixed(1)}` });
  factors.push({ label: "설기", finding: `식상 ${groups.식상.toFixed(1)}` });
  factors.push({ label: "제극", finding: `재성 ${groups.재성.toFixed(1)} · 관성 ${groups.관성.toFixed(1)}` });

  // 7) 합충형파해
  const relNotes: string[] = [];
  if (stemCombined(inp, "day")) {
    relNotes.push("일간이 천간합에 묶임");
    review.push("일간 천간합 — 합거·합화 여부는 판정하지 않습니다.");
  }
  if (inClash(inp, "month")) relNotes.push("월지 충 (가중치 ×0.5)");
  if (inClash(inp, "day")) relNotes.push("일지 충 (가중치 ×0.5)");
  factors.push({ label: "합충형파해", finding: relNotes.join(" · ") || "강약에 반영할 합충 없음" });

  // 종합
  const coreScore = (deukryeong ? 1 : -1) + { 강: 1, 중: 0.5, 약: 0, 무: -1 }[rootLevel];
  const aux = (supportShare - 0.5) * 2; // -1..1
  const total2 = coreScore + aux;
  let specialReview: string | null = null;
  if (supportShare >= 0.85 && deukryeong && rootLevel !== "무") specialReview = "생조 기운이 압도적 — 종왕·전왕 등 특수격 검토 필요";
  if (supportShare <= 0.15 && !deukryeong && rootLevel === "무") specialReview = "일간이 뿌리 없이 고립 — 종재·종관·종아 등 종격 검토 필요";
  const thresholds: [number, StrengthLevel][] = [[2.25, "태강"], [0.75, "신강"], [-0.75, "중화"], [-2.25, "신약"]];
  const level: StrengthLevel = thresholds.find(([t]) => total2 >= t)?.[1] ?? "태약";
  const verdict = specialReview ? "판정 보류" : level;
  if (specialReview) review.push(specialReview);

  const nearEdge = thresholds.some(([t]) => Math.abs(total2 - t) < 0.25);
  const uncertainty: Uncertainty = specialReview || relNotes.length >= 2 ? "높음" : nearEdge || !inp.siryeong || relNotes.length ? "보통" : "낮음";
  factors.push({
    label: "종합",
    finding: verdict,
    detail: `핵심(득령·통근) ${coreScore.toFixed(2)} + 보조(생조 비율 ${(supportShare * 100).toFixed(0)}%) ${aux.toFixed(2)} = ${total2.toFixed(2)}`,
  });

  return {
    result: { verdict, deukryeong, rootLevel, rootScore, supportShare, coreScore, groups, specialReview },
    theory: "월령·통근·투간·생극제화·합충 종합 (월령·통근 우선, 수치는 보조)",
    policyVersion: RULES.version,
    uncertainty,
    factors,
    reviewNeeded: review,
  };
}
