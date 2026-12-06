import { EL_KO, SOURCE, candidateFor, envelope, review, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, PatternResult, TheoryResult } from "./types";

/** Define a concrete structure to review before searching a remedy; strongest element is not the disease. */
export function analyzeByeongyak(inp: JudgementInput, pattern: PatternResult): Judgement<TheoryResult> {
  const risks = pattern.risks.filter((r) => r.breakers.length > 0);
  const candidates = risks.flatMap((r) => r.rescuers.map((s) => candidateFor(inp, stemEl(s.stem), `${r.candidate}: ${r.problem}의 구응 후보 검토`, SOURCE.principle.title, [s.stem])));
  const problem = risks.length ? risks.map((r) => `${r.candidate}: ${r.problem}`).join(" / ") : "확정된 구조적 병이 없습니다. 오행의 개수만으로 병을 정의하지 않습니다.";
  return envelope(inp, { theory: "병약", needed: review<boolean>("격국을 훼손하는 요소의 유효 작용과 구조적 병을 먼저 확정해야 합니다."), urgency: review("병약 긴급성 미확정"), problem, candidates }, "격국 성패·생극 구조에 근거한 병약 검토", [
    { label: "구조적 병 검토", finding: problem, detail: "파격 요소의 출현은 구조적 병의 확정이 아닙니다. 과다 생조·제극 여부는 작용력 검증을 기다립니다." },
    { label: "약 후보", finding: candidates.map((c) => `${c.stems.join("·")}(${EL_KO[c.element]})`).join(" / ") || "검증 없이 약을 부여하지 않음", detail: "실제 명식에서 발견한 구응 요소만 검토하며 가장 많은 오행의 반대 오행으로 자동 결정하지 않습니다." },
  ], ["병의 정의와 구응 후보의 실제 작용·통근·투간 검증 필요"], [SOURCE.principle]);
}
