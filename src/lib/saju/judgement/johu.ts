import { computed } from "../computed";
import type { Branch, FiveElement, Stem } from "../types";
import { EL_KO, SOURCE, candidateFor, envelope, rootsFor, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, TheoryResult, YongCandidate } from "./types";

const BRANCH_EL: Record<Branch, FiveElement> = {
  寅: "wood", 卯: "wood", 辰: "earth",
  巳: "fire", 午: "fire", 未: "earth",
  申: "metal", 酉: "metal", 戌: "earth",
  亥: "water", 子: "water", 丑: "earth",
};

const WINTER_BRANCHES: readonly Branch[] = ["亥", "子", "丑"];
const SUMMER_BRANCHES: readonly Branch[] = ["巳", "午", "未"];

/** 궁통보감 핵심 월별 참고 조항 */
export const JOHU_CLAUSES: { day: Stem; month: Branch; stems: Stem[]; quote: string; problem: string }[] = [
  { day: "甲", month: "寅", stems: ["丙", "癸"], quote: "正月甲木，初春尚有餘寒，得丙癸逢", problem: "초봄 갑목의 여한과 수화 상제 검토" },
  { day: "甲", month: "卯", stems: ["庚"], quote: "二月甲木，庚金得所，名陽刃駕殺", problem: "중봄 갑목의 양인과 금의 제어 검토" },
  { day: "丙", month: "亥", stems: ["甲", "戊"], quote: "十月丙火，太陽失令，見甲木生火，原局木火已旺則不急調候", problem: "초겨울 병화의 한기 및 원국 목화 세력 충족 여부 검토" },
  { day: "丙", month: "子", stems: ["壬", "戊", "甲"], quote: "十一月丙火，冬至一陽生，弱中復強", problem: "한겨울 병화의 한습 조절 및 목화 보온 검토" },
];

function countElementInPillars(inp: JudgementInput, target: FiveElement): number {
  let count = 0;
  for (const { pillar } of inp.pillars) {
    if (stemEl(pillar.stem) === target) count += 1;
    if (BRANCH_EL[pillar.branch] === target) count += 1;
  }
  return count;
}

export function analyzeJohu(inp: JudgementInput): Judgement<TheoryResult> {
  const monthBranch = inp.month.branch;
  const clause = JOHU_CLAUSES.find((r) => r.day === inp.dayStem && r.month === monthBranch);

  const fireCount = countElementInPillars(inp, "fire");
  const waterCount = countElementInPillars(inp, "water");
  const woodCount = countElementInPillars(inp, "wood");
  const dampEarthCount = inp.pillars.filter((p) => p.pillar.branch === "辰" || p.pillar.branch === "丑").length;

  const fireRoots = rootsFor(inp, "fire");
  const waterRoots = rootsFor(inp, "water");

  let neededValue = false;
  let urgencyValue: "높음" | "보통" | "낮음" | "없음" = "없음";
  let problem = "";
  const candidates: YongCandidate[] = [];
  const basis: string[] = [];

  if (WINTER_BRANCHES.includes(monthBranch)) {
    // Step 1 2중 게이트: 동절(亥·子·丑) + 원국 화기 결핍 검사
    if (fireCount === 0) {
      neededValue = true;
      urgencyValue = "높음";
      problem = `동절(${monthBranch}월) 출생이며 원국에 화(火) 기운이 부재하여 한기를 녹일 조후가 시급합니다.`;
      basis.push(`동절 ${monthBranch}월 · 원국 화 0자 → 조후 긴급(높음)`);
      candidates.push(candidateFor(inp, "fire", problem, SOURCE.johu.title, ["丙", "丁"]));
    } else if (fireCount === 1 && fireRoots.length === 0 && waterCount >= 2) {
      neededValue = true;
      urgencyValue = monthBranch === "子" || monthBranch === "丑" ? "높음" : "보통";
      problem = `동절(${monthBranch}월)에 수기가 강하고 화기(1자)가 무근하여 온기를 보강하는 조후가 필요합니다.`;
      basis.push(`동절 ${monthBranch}월 · 무근 화 1자 · 수 ${waterCount}자 → 조후 ${urgencyValue}`);
      candidates.push(candidateFor(inp, "fire", problem, SOURCE.johu.title, ["丙", "丁"]));
    } else if (fireCount >= 2 || (fireCount >= 1 && woodCount >= 2 && fireRoots.length > 0)) {
      neededValue = false;
      urgencyValue = "없음";
      problem = `동절(${monthBranch}월)이나 원국에 화(${fireCount}자)·목(${woodCount}자) 온기가 이미 갖춰져 조후가 시급하지 않습니다.`;
      basis.push(`동절 ${monthBranch}월 · 화 ${fireCount}자/목 ${woodCount}자로 원국 조후 충족 → 조후 생략`);
    } else {
      neededValue = false;
      urgencyValue = "낮음";
      problem = `동절(${monthBranch}월)이나 원국에 기본 화기(${fireCount}자)가 존재하여 조후 우선순위가 낮습니다.`;
      basis.push(`동절 ${monthBranch}월 · 화 ${fireCount}자 존재 → 조후 낮음`);
    }
  } else if (SUMMER_BRANCHES.includes(monthBranch)) {
    // Step 1 2중 게이트: 하절(巳·午·未) + 원국 수기·습토 결핍 검사
    if (waterCount === 0 && dampEarthCount === 0) {
      neededValue = true;
      urgencyValue = "높음";
      problem = `하절(${monthBranch}월) 출생이며 원국에 수(水)와 습토(辰·丑)가 모두 부재하여 조열을 식힐 조후가 시급합니다.`;
      basis.push(`하절 ${monthBranch}월 · 원국 수 0자/습토 0자 → 조후 긴급(높음)`);
      candidates.push(candidateFor(inp, "water", problem, SOURCE.johu.title, ["壬", "癸"]));
    } else if ((waterCount === 0 && dampEarthCount > 0) || (waterCount === 1 && waterRoots.length === 0 && fireCount >= 2)) {
      neededValue = true;
      urgencyValue = "보통";
      problem = `하절(${monthBranch}월) 열기에 비해 수기가 약하여 수(水) 조후의 보조가 필요합니다.`;
      basis.push(`하절 ${monthBranch}월 · 수 ${waterCount}자/습토 ${dampEarthCount}자 → 조후 보통`);
      candidates.push(candidateFor(inp, "water", problem, SOURCE.johu.title, ["壬", "癸"]));
    } else if (waterCount >= 2) {
      neededValue = false;
      urgencyValue = "없음";
      problem = `하절(${monthBranch}월)이나 원국에 수기(${waterCount}자)가 충분해 조후가 시급하지 않습니다.`;
      basis.push(`하절 ${monthBranch}월 · 수 ${waterCount}자로 원국 조후 충족 → 조후 생략`);
    } else {
      neededValue = false;
      urgencyValue = "낮음";
      problem = `하절(${monthBranch}월)이나 원국에 기본 수기(${waterCount}자)가 있어 조후 우선순위가 낮습니다.`;
      basis.push(`하절 ${monthBranch}월 · 수 ${waterCount}자 존재 → 조후 낮음`);
    }
  } else if (monthBranch === "寅" && waterCount >= 3 && fireCount === 0) {
    neededValue = true;
    urgencyValue = "보통";
    problem = `초봄(寅월) 여한 속에서 수기(${waterCount}자)가 과다하고 화기가 없어 온기 보강이 필요합니다.`;
    basis.push(`초봄 寅월 여한 · 수 ${waterCount}자/화 0자 → 조후 보통`);
    candidates.push(candidateFor(inp, "fire", problem, SOURCE.johu.title, ["丙", "丁"]));
  } else if (monthBranch === "戌" && fireCount >= 3 && waterCount === 0) {
    neededValue = true;
    urgencyValue = "보통";
    problem = `늦가을 조토(戌월)에 화기(${fireCount}자)가 과다하고 수기가 없어 윤택한 수기 보강이 필요합니다.`;
    basis.push(`늦가을 戌월 조열 · 화 ${fireCount}자/수 0자 → 조후 보통`);
    candidates.push(candidateFor(inp, "water", problem, SOURCE.johu.title, ["壬", "癸"]));
  } else {
    neededValue = false;
    urgencyValue = "없음";
    problem = `춘·추절(${monthBranch}월)로 한난 편중이 극심하지 않아 조후를 생략하고 억부 단계로 넘어갑니다.`;
    basis.push(`온화 계절(${monthBranch}월) → 조후 생략`);
  }

  return envelope(
    inp,
    {
      theory: "조후",
      needed: computed(neededValue, basis),
      urgency: computed(urgencyValue, basis),
      problem,
      candidates,
    },
    "궁통보감 참고 · 계절 한난 및 원국 수화 충족 2중 게이트",
    [
      {
        label: "조후 판정",
        finding: `${neededValue ? "필요" : "생략"} (긴급성: ${urgencyValue})`,
        detail: problem,
      },
      {
        label: "수화·한난 분포",
        finding: `월지 ${monthBranch} · 화 ${fireCount}자(통근 ${fireRoots.length}) · 수 ${waterCount}자(통근 ${waterRoots.length}) · 목 ${woodCount}자 · 습토 ${dampEarthCount}자`,
        detail: "단순 계절이 아니라 원국 내 실제 수화·목·습토 분포를 대조해 긴급성을 결정합니다.",
      },
      {
        label: "월별 출전",
        finding: clause?.quote ?? `${inp.dayStem}일간 ${monthBranch}월 계절 한난 기준 적용`,
        detail: candidates.length
          ? `조후 후보: ${candidates.map((c) => `${EL_KO[c.element]}(${c.stems.join("·")})`).join(" / ")}`
          : "별도 조후 용신 후보 없음",
      },
    ],
    [],
    [SOURCE.johu],
  );
}
