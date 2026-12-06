import { computed } from "../computed";
import { EL_KO, SOURCE, candidateFor, elementFromGroup, envelope, review, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, StrengthResult, TenGodGroup, TheoryResult } from "./types";

/** Confirmed strength is an input prerequisite, not recomputed by a fixed element formula here. */
export function analyzeEokbu(inp: JudgementInput, strength: StrengthResult): Judgement<TheoryResult> {
  const verdict = strength.verdict;
  const directions: TenGodGroup[] = verdict.status !== "computed" ? [] : verdict.value === "신강" || verdict.value === "태강" ? ["식상", "재성", "관성"] : verdict.value === "신약" || verdict.value === "태약" ? ["비겁", "인성"] : [];
  const candidates = directions.map((g) => candidateFor(inp, elementFromGroup(stemEl(inp.dayStem), g), `${g}의 ${g === "인성" || g === "비겁" ? "생조·통근" : "설기·제극·소모"} 작용 검토`, "사용자 확정 억부 검토 기준"));
  const problem = verdict.status === "computed" ? `${verdict.value}: 실제 뿌리·투간·합충을 대조해 조절 가능성을 검토합니다.` : "신강신약의 최종 판정이 보류되어 억부 방향을 확정할 수 없습니다.";
  return envelope(inp, { theory: "억부", needed: verdict.status === "computed" && directions.length ? computed(true, ["확정된 신강신약에 따른 조절 검토 필요; 개별 용신은 미확정"]) : review("신강신약 확정 또는 중화 구조의 안정성 검토 필요"), urgency: review("억부의 긴급성 미확정"), problem, candidates }, "월령·통근 종합 신강신약에 따른 억부 검토", [
    { label: "선행 판정", finding: verdict.status === "computed" ? verdict.value : "신강신약 판정 보류", detail: problem },
    { label: "실제 작용 후보", finding: candidates.map((c) => `${EL_KO[c.element]}: 투간 ${c.presence.exposed.length}곳, 통근 ${c.presence.roots.length}곳`).join(" / ") || "방향 미확정 — 후보를 임의 지정하지 않음", detail: "후보의 존재·통근·합충을 보존하며 신강·신약만으로 단일 오행을 선택하지 않습니다." },
  ], ["각 후보가 격국·조후를 훼손하는지 검토 필요", "실제 유효 작용을 검증하기 전 단일 억부용신을 확정하지 않음"], [SOURCE.strength]);
}
