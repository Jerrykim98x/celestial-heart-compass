import { ROK, WOLGEOP, YANGIN } from "../tables/rok-in";
import type { TenGod } from "../types";
import { KEY_KO, SOURCE, envelope, review, tenGodOfStem } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, PatternCandidate, PatternResult, PatternRisk } from "./types";

const NAME: Partial<Record<TenGod, string>> = { 정관: "정관격", 편관: "편관격", 정재: "정재격", 편재: "편재격", 정인: "정인격", 편인: "편인격", 식신: "식신격", 상관: "상관격" };
/** These matches are review flags, NOT a 成敗/救應 judgement by mere presence. */
export const BREAK_RULES: Partial<Record<TenGod, { breaks: TenGod[]; rescues: TenGod[]; note: string }>> = {
  정관: { breaks: ["상관"], rescues: ["정인", "편인"], note: "상관견관·인성 제상관 검토" },
  정재: { breaks: ["비견", "겁재"], rescues: ["정관", "편관", "식신", "상관"], note: "비겁 쟁재·관살 제겁·식상 통관 검토" },
  편재: { breaks: ["비견", "겁재"], rescues: ["정관", "편관", "식신", "상관"], note: "비겁 쟁재·관살 제겁·식상 통관 검토" },
  정인: { breaks: ["정재", "편재"], rescues: ["비견", "겁재"], note: "재성 괴인·비겁 제재 검토" },
  식신: { breaks: ["편인"], rescues: ["정재", "편재"], note: "효신탈식·재성 제효 검토" },
  상관: { breaks: ["정관"], rescues: ["정인", "편인", "정재", "편재"], note: "상관견관·상관패인·상관생재 검토" },
};
export function analyzePattern(inp: JudgementInput): Judgement<PatternResult> {
  const month = inp.pillars.find((p) => p.key === "month");
  if (!month) throw new Error("Month pillar required");
  const main = month.hidden.find((h) => h.role === "정기");
  if (!main) throw new Error("Month main qi required");
  const candidates: PatternCandidate[] = [];
  const visible = inp.pillars.filter((p) => p.key !== "day");
  const structural = ROK[inp.dayStem] === month.pillar.branch ? "건록격" : YANGIN[inp.dayStem] === month.pillar.branch ? "양인격" : WOLGEOP[inp.dayStem] === month.pillar.branch ? "월겁격" : null;
  if (structural) candidates.push({ name: structural, stem: main.stem, tenGod: tenGodOfStem(inp.dayStem, main.stem), source: structural === "건록격" ? "건록" : structural === "양인격" ? "양인" : "월겁", positions: [] });
  for (const h of month.hidden) {
    const positions = visible.filter((p) => p.pillar.stem === h.stem).map((p) => p.key);
    const god = tenGodOfStem(inp.dayStem, h.stem), name = NAME[god];
    if (!positions.length || !name) continue;
    candidates.push({ name, stem: h.stem, tenGod: god, source: h.role === "정기" ? "본기 투출" : h.role === "중기" ? "중기 투출" : "여기 투출", positions });
  }
  if (!candidates.length) {
    const god = tenGodOfStem(inp.dayStem, main.stem), name = NAME[god];
    if (name) candidates.push({ name, stem: main.stem, tenGod: god, source: "본기 미투출", positions: [] });
  }
  const risks: PatternRisk[] = candidates.flatMap((c) => {
    const rule = BREAK_RULES[c.tenGod];
    if (!rule) return [];
    const entries = visible.map((p) => ({ key: p.key, stem: p.pillar.stem, tenGod: tenGodOfStem(inp.dayStem, p.pillar.stem) }));
    return [{ candidate: c.name, problem: rule.note, breakers: entries.filter((p) => rule.breaks.includes(p.tenGod)), rescuers: entries.filter((p) => rule.rescues.includes(p.tenGod)), conclusion: review<"파격" | "구응">("파격·구응 요소의 존재만 대조했습니다. 통근·선후·위치·합충의 유효 작용 검증 전에는 성패를 확정하지 않습니다.") }];
  });
  const monthRelations = inp.relations.filter((r) => r.members.includes("month"));
  const changes = monthRelations.some((r) => r.type === "삼합" || r.type === "방합");
  const status = !candidates.length ? "판정 보류" as const : changes ? "변격 검토" as const : "후보" as const;
  return envelope(inp, { status, primary: review<string>("복수 투출·사령·상신·성패·변격 검토가 남아 단일 격국을 확정하지 않습니다."), candidates, risks, monthRelations },
    "자평진전 · 월령 취격·용신 변화 (고전의 용신은 월령의 격신이며 최종 조절 용신과 구분)", [
      { label: "월령", finding: `${month.pillar.branch} · 본기 ${main.stem}`, detail: `월률분야 ${month.hidden.map((h) => `${h.stem} ${h.role} ${h.days}일`).join(" · ")}` },
      { label: "사령", finding: inp.month.siryeong.status === "computed" ? inp.month.siryeong.value : "판정 보류", detail: "월지 본기와 사령을 구분합니다. 30일 배분표를 실제 절기 길이에 적용하는 규칙은 미확정입니다." },
      { label: "투간·격 후보", finding: candidates.map((c) => `${c.name}(${c.stem}, ${c.source}${c.positions.length ? `, ${c.positions.map((p) => KEY_KO[p]).join("·")}` : ""})`).join(" / ") || "확인된 후보 없음", detail: "후보마다 근거와 투출 위치를 보존합니다. 지장간의 존재만으로 성격을 확정하지 않습니다." },
      { label: "성패·구응", finding: risks.map((r) => `${r.candidate}: 파격 검토 ${r.breakers.map((p) => p.tenGod).join("·") || "없음"}, 구응 검토 ${r.rescuers.map((p) => p.tenGod).join("·") || "없음"}`).join(" / ") || "개별 상신 검토 필요", detail: "검토 요소의 출현은 파격 또는 구응의 확정이 아닙니다." },
      { label: "변격", finding: changes ? "월령의 삼합·방합 참여 — 변격 검토" : "합화 여부 미확정", detail: "관계 배합만으로 오행을 바꾸거나 격을 변환하지 않습니다." },
    ], ["월령·사령·상신의 성립 및 파격·구응 조건에 대한 독립 검증 필요", ...(structural ? ["녹·겁·인 계열의 상신과 특수 구조를 별도 검토합니다."] : [])], [SOURCE.pattern, SOURCE.principle]);
}
