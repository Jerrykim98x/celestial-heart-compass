import { computed } from "../computed";
import type { FiveElement } from "../types";
import { EL_KO, KEY_KO, SOURCE, candidateFor, envelope, review, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, TheoryResult } from "./types";

/** Starting points stipulated by the user, NOT automatic useful gods. */
export const BRIDGES: readonly { attacker: FiveElement; target: FiveElement; bridge: FiveElement }[] = [
  { attacker: "wood", target: "earth", bridge: "fire" },
  { attacker: "earth", target: "water", bridge: "metal" },
  { attacker: "water", target: "fire", bridge: "wood" },
  { attacker: "fire", target: "metal", bridge: "earth" },
  { attacker: "metal", target: "wood", bridge: "water" },
];
export function analyzeTonggwan(inp: JudgementInput): Judgement<TheoryResult> {
  const pairs = BRIDGES.flatMap((rule) => {
    const a = inp.pillars.filter((p) => stemEl(p.pillar.stem) === rule.attacker);
    const b = inp.pillars.filter((p) => stemEl(p.pillar.stem) === rule.target);
    return a.length && b.length ? [{ rule, a, b }] : [];
  });
  const candidates = pairs.map(({ rule }) => candidateFor(inp, rule.bridge, `${EL_KO[rule.attacker]}·${EL_KO[rule.target]}의 극 관계를 연결할 ${EL_KO[rule.bridge]} 검토`, "사용자 확정 통관 출발 관계표"));
  const complete = inp.includesHour;
  const problem = pairs.length ? "천간에 극 관계가 확인됩니다. 양측의 실제 대립·막힘과 후보의 통근·투간·연결 가능성은 별도 검토합니다." : "확정된 천간에서 양측이 동시에 드러난 통관 대립 후보가 없습니다. 지장간의 유효 대립은 미확정입니다.";
  return envelope(inp, { theory: "통관", needed: review<boolean>(complete ? "천간의 극 관계 유무만 확인했습니다. 지장간의 유효 대립·막힘이 확인되기 전 통관 필요성을 확정하지 않습니다." : "시주 미상: 전체 대립 구조를 확정하지 않습니다."), urgency: review("통관 긴급성 미확정"), problem, candidates }, "생극 관계의 대립·연결 검토 (필요 없는 통관용신은 부여하지 않음)", [
    { label: "천간 대립 후보", finding: pairs.map(({ rule, a, b }) => `${EL_KO[rule.attacker]}(${a.map((p) => KEY_KO[p.key]).join("·")}) → ${EL_KO[rule.target]}(${b.map((p) => KEY_KO[p.key]).join("·")})`).join(" / ") || "없음", detail: "상극의 존재가 실제 대립의 강도나 통관 필요성의 확정은 아닙니다." },
    { label: "연결 오행", finding: candidates.map((c) => `${EL_KO[c.element]}: 천간 ${c.presence.visible.length}, 지장간 ${c.presence.hidden.length}, 투간 ${c.presence.exposed.length}`).join(" / ") || "통관 후보 없음", detail: "부재한 후보는 명식에 있다고 채우지 않습니다. 합충 배합은 작용력 확정과 구분합니다." },
  ], ["양측의 실제 작용·강도·위치와 매개 오행의 연결 가능성 검증 필요"], [SOURCE.principle]);
}
