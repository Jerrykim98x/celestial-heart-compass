import { EL_KO, SOURCE, envelope, review } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, PatternResult, StrengthResult, UsefulGodResult } from "./types";
import { analyzeJohu } from "./johu";
import { analyzeEokbu } from "./eokbu";
import { analyzeTonggwan } from "./tonggwan";
import { analyzeByeongyak } from "./byeongyak";

/** No vote, no overwriting an independent theory, no candidate promoted to final useful god. */
export function reconcileTheories(inp: JudgementInput, theories: UsefulGodResult["theories"], reviews: string[] = []): Judgement<UsefulGodResult> {
  const entries = Object.values(theories);
  const conflicts: UsefulGodResult["conflicts"] = [];
  for (const [i, a] of entries.entries()) for (const [j, b] of entries.entries()) {
    if (j <= i || !a.result.candidates.length || !b.result.candidates.length) continue;
    const ae = [...new Set(a.result.candidates.map((c) => c.element))];
    const be = [...new Set(b.result.candidates.map((c) => c.element))];
    if (ae.every((e) => be.includes(e)) && be.every((e) => ae.includes(e))) continue;
    conflicts.push({ theories: [a.result.theory, b.result.theory], elements: [...new Set([...ae, ...be])],
      explanation: `${a.result.theory}: ${a.result.problem} / ${b.result.theory}: ${b.result.problem} — 서로 다른 문제의 검토 후보이며 확정 용신의 충돌은 아닙니다. 통근·투간·격국 유지·작용력과 긴급성을 대조해야 합니다.` });
  }
  const wait = <T>() => review<T>("독립 이론의 필요성·긴급성·후보의 유효 작용 및 격국 유지가 미확정입니다. 다수결이나 단일 후보만으로 확정하지 않습니다.");
  return envelope(inp, { mode: "복합·판정 유보", yong: wait(), aux: wait(), hee: wait(), gi: wait(), gu: wait(), theories, conflicts }, "자평진전 중심 + 궁통보감 참고 · 독립 이론 충돌 조정", [
    { label: "이론별 문제", finding: entries.map((t) => `${t.result.theory}: ${t.result.problem}`).join(" / "), detail: "각 이론의 결과·근거·불확실성을 독립 보존합니다." },
    { label: "후보 비교", finding: entries.map((t) => `${t.result.theory}: ${t.result.candidates.map((c) => EL_KO[c.element]).join("·") || "미확정"}`).join(" / "), detail: "존재·통근·투간·합충의 위치는 각 후보의 근거에 기록합니다. 같은 후보가 반복돼도 다수결로 결정하지 않습니다." },
    { label: "최종 판정", finding: "복합·판정 유보", detail: "용신·보조용신·희신·기신·구신을 별도 저장하며 미확정 항목을 빈 배열의 확정 결과로 가장하지 않습니다." },
  ], ["격국 유지·조후 긴급성·억부·실제 통관·구조적 병·합충 작용의 검증 및 특수격 검토 필요", ...reviews], [SOURCE.strength, SOURCE.pattern, SOURCE.johu]);
}
export function analyzeUsefulGod(inp: JudgementInput, strength: StrengthResult, pattern: PatternResult) {
  return reconcileTheories(inp, { johu: analyzeJohu(inp), eokbu: analyzeEokbu(inp, strength), tonggwan: analyzeTonggwan(inp), byeongyak: analyzeByeongyak(inp, pattern) }, strength.specialReview);
}
