import type { EarthlyBranch, FiveElement, HeavenlyStem, Pillar } from "../types";
import type { Factor, StrengthLevel } from "./types";

export interface PillarSetInput {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour?: Pillar | null;
}

export interface JeokcheonsuStrengthEval {
  score: number;
  rawScore: number;
  maxPossibleScore: number;
  hasHour: boolean;
  /** 엔진 전역 호환용 5단계 등급 ("태강" | "신강" | "중화" | "신약" | "태약") */
  verdictLevel: StrengthLevel;
  /** 화면 표시용 6단계 세부 등급 ("태강" | "신강" | "중화신강" | "중화신약" | "신약" | "태약") */
  detailGrade: "태강" | "신강" | "중화신강" | "중화신약" | "신약" | "태약";
  breakdown: {
    deukRyeong: number;
    deukJi: number;
    deukSe: number;
    dynamicAdj: number;
  };
  factors: Factor[];
}

const STEM_ELEMENT: Record<HeavenlyStem, FiveElement> = {
  갑: "wood",
  을: "wood",
  병: "fire",
  정: "fire",
  무: "earth",
  기: "earth",
  경: "metal",
  신: "metal",
  임: "water",
  계: "water",
};

/** key 오행이 value 오행을 생(生)함 */
const ELEMENT_GENERATES: Record<FiveElement, FiveElement> = {
  wood: "fire",
  fire: "earth",
  earth: "metal",
  metal: "water",
  water: "wood",
};

/** key 오행이 value 오행을 극(剋)함 */
const ELEMENT_CONTROLS: Record<FiveElement, FiveElement> = {
  wood: "earth",
  earth: "water",
  water: "fire",
  fire: "metal",
  metal: "wood",
};

interface HiddenStemDay {
  stem: HeavenlyStem;
  days: number;
}

/** 월률분야 30일 기준 지장간 배분 (초기 → 중기 → 본기 순) */
const BRANCH_HIDDEN_DAYS: Record<EarthlyBranch, HiddenStemDay[]> = {
  자: [
    { stem: "임", days: 10 },
    { stem: "계", days: 20 },
  ],
  축: [
    { stem: "계", days: 9 },
    { stem: "신", days: 3 },
    { stem: "기", days: 18 },
  ],
  인: [
    { stem: "무", days: 7 },
    { stem: "병", days: 7 },
    { stem: "갑", days: 16 },
  ],
  묘: [
    { stem: "갑", days: 10 },
    { stem: "을", days: 20 },
  ],
  진: [
    { stem: "을", days: 9 },
    { stem: "계", days: 3 },
    { stem: "무", days: 18 },
  ],
  사: [
    { stem: "무", days: 7 },
    { stem: "경", days: 7 },
    { stem: "병", days: 16 },
  ],
  오: [
    { stem: "병", days: 10 },
    { stem: "기", days: 9 },
    { stem: "정", days: 11 },
  ],
  미: [
    { stem: "정", days: 9 },
    { stem: "을", days: 3 },
    { stem: "기", days: 18 },
  ],
  신: [
    { stem: "무", days: 7 },
    { stem: "임", days: 7 },
    { stem: "경", days: 16 },
  ],
  유: [
    { stem: "경", days: 10 },
    { stem: "신", days: 20 },
  ],
  술: [
    { stem: "신", days: 9 },
    { stem: "정", days: 3 },
    { stem: "무", days: 18 },
  ],
  해: [
    { stem: "무", days: 7 },
    { stem: "갑", days: 7 },
    { stem: "임", days: 16 },
  ],
};

const TRINE_GROUPS: { branches: [EarthlyBranch, EarthlyBranch, EarthlyBranch]; cardinal: EarthlyBranch; element: FiveElement; label: string }[] = [
  { branches: ["신", "자", "진"], cardinal: "자", element: "water", label: "신자진(申子辰) 수국" },
  { branches: ["해", "묘", "미"], cardinal: "묘", element: "wood", label: "해묘미(亥卯未) 목국" },
  { branches: ["인", "오", "술"], cardinal: "오", element: "fire", label: "인오술(寅午戌) 화국" },
  { branches: ["사", "유", "축"], cardinal: "유", element: "metal", label: "사유축(巳酉丑) 금국" },
];

const DIRECTIONAL_GROUPS: { branches: [EarthlyBranch, EarthlyBranch, EarthlyBranch]; element: FiveElement; label: string }[] = [
  { branches: ["인", "묘", "진"], element: "wood", label: "인묘진(寅卯辰) 동방목" },
  { branches: ["사", "오", "미"], element: "fire", label: "사오미(巳午未) 남방화" },
  { branches: ["신", "유", "술"], element: "metal", label: "신유술(申酉戌) 서방금" },
  { branches: ["해", "자", "축"], element: "water", label: "해자축(亥子丑) 북방수" },
];

const SIX_HARMONIES: { pair: [EarthlyBranch, EarthlyBranch]; element: FiveElement; label: string }[] = [
  { pair: ["자", "축"], element: "earth", label: "자축합토" },
  { pair: ["인", "해"], element: "wood", label: "인해합목" },
  { pair: ["묘", "술"], element: "fire", label: "묘술합화" },
  { pair: ["진", "유"], element: "metal", label: "진유합금" },
  { pair: ["사", "신"], element: "water", label: "사신합수" },
  { pair: ["오", "미"], element: "fire", label: "오미합화" },
];

const SIX_CLASHES: [EarthlyBranch, EarthlyBranch][] = [
  ["자", "오"],
  ["축", "미"],
  ["인", "신"],
  ["묘", "유"],
  ["진", "술"],
  ["사", "해"],
];

function isAllyElement(dayEl: FiveElement, targetEl: FiveElement): boolean {
  // 비겁(동일 오행) 또는 인성(일간을 생하는 오행)
  return targetEl === dayEl || ELEMENT_GENERATES[targetEl] === dayEl;
}

function getAllyDays(branch: EarthlyBranch, dayEl: FiveElement): { allyDays: number; mainIsAlly: boolean } {
  const entries = BRANCH_HIDDEN_DAYS[branch];
  let allyDays = 0;
  for (const e of entries) {
    if (isAllyElement(dayEl, STEM_ELEMENT[e.stem])) {
      allyDays += e.days;
    }
  }
  const mainEntry = entries[entries.length - 1];
  const mainIsAlly = mainEntry ? isAllyElement(dayEl, STEM_ELEMENT[mainEntry.stem]) : false;
  return { allyDays, mainIsAlly };
}

/** ① 득령(得令): 최대 35점 */
function calcDeukRyeong(monthBranch: EarthlyBranch, dayEl: FiveElement): { score: number; note: string } {
  const { allyDays, mainIsAlly } = getAllyDays(monthBranch, dayEl);
  if (mainIsAlly) {
    const score = Math.min(35, Math.round(30 + (allyDays / 30) * 5));
    return {
      score,
      note: `월지 ${monthBranch} 본기 득령 (지장간 아군 ${allyDays}/30일 → ${score}/35점)`,
    };
  }
  if (allyDays > 0) {
    const score = Math.max(1, Math.round((allyDays / 30) * 21));
    return {
      score,
      note: `월지 ${monthBranch} 본기 실령이나 지장간 내 비겁·인성 ${allyDays}/30일 내장 (${score}/35점)`,
    };
  }
  return {
    score: 0,
    note: `월지 ${monthBranch} 지장간 내 비겁·인성 없음 (0/35점)`,
  };
}

/** ② 득지(得地): 일지 18점 + 시지 12점 + 년지 5점 = 최대 35점 */
function calcDeukJi(
  pillars: PillarSetInput,
  dayEl: FiveElement,
): { score: number; maxScore: number; note: string } {
  const slots: { label: string; branch: EarthlyBranch; max: number }[] = [
    { label: `일지(${pillars.day.branch})`, branch: pillars.day.branch, max: 18 },
    ...(pillars.hour ? [{ label: `시지(${pillars.hour.branch})`, branch: pillars.hour.branch, max: 12 }] : []),
    { label: `년지(${pillars.year.branch})`, branch: pillars.year.branch, max: 5 },
  ];

  let total = 0;
  let maxScore = 0;
  const parts: string[] = [];

  for (const slot of slots) {
    maxScore += slot.max;
    const { allyDays, mainIsAlly } = getAllyDays(slot.branch, dayEl);
    if (allyDays === 0) {
      parts.push(`${slot.label} 0/${slot.max}`);
      continue;
    }
    const multiplier = mainIsAlly ? 1.16 : 0.85;
    const pts = Math.min(slot.max, Math.max(1, Math.round(slot.max * (allyDays / 30) * multiplier)));
    total += pts;
    parts.push(`${slot.label} ${pts}/${slot.max}`);
  }

  return {
    score: total,
    maxScore,
    note: `${parts.join(" · ")} (합계 ${total}/${maxScore}점)`,
  };
}

/** ③ 득세(得勢): 월간 9점 + 시간 7점 + 년간 4점 = 최대 20점 */
function calcDeukSe(
  pillars: PillarSetInput,
  dayEl: FiveElement,
): { score: number; maxScore: number; note: string } {
  const branches: EarthlyBranch[] = [
    pillars.year.branch,
    pillars.month.branch,
    pillars.day.branch,
    ...(pillars.hour ? [pillars.hour.branch] : []),
  ];

  // 지장간에 존재하는 모든 오행 집합 (통근 확인용)
  const rootedElements = new Set<FiveElement>();
  for (const b of branches) {
    for (const h of BRANCH_HIDDEN_DAYS[b]) {
      rootedElements.add(STEM_ELEMENT[h.stem]);
    }
  }

  const stemSlots: { label: string; stem: HeavenlyStem; max: number }[] = [
    { label: `월간(${pillars.month.stem})`, stem: pillars.month.stem, max: 9 },
    ...(pillars.hour ? [{ label: `시간(${pillars.hour.stem})`, stem: pillars.hour.stem, max: 7 }] : []),
    { label: `년간(${pillars.year.stem})`, stem: pillars.year.stem, max: 4 },
  ];

  let total = 0;
  let maxScore = 0;
  const parts: string[] = [];

  for (const slot of stemSlots) {
    maxScore += slot.max;
    const el = STEM_ELEMENT[slot.stem];
    if (!isAllyElement(dayEl, el)) {
      parts.push(`${slot.label} 0/${slot.max}`);
      continue;
    }
    const hasRoot = rootedElements.has(el);
    const pts = hasRoot ? slot.max : Math.max(1, Math.round(slot.max * 0.5));
    total += pts;
    parts.push(`${slot.label} ${pts}/${slot.max}${hasRoot ? "(통근)" : "(허투)"}`);
  }

  return {
    score: total,
    maxScore,
    note: `${parts.join(" · ")} (합계 ${total}/${maxScore}점)`,
  };
}

/** ④ 동태 보정(動態補正): 삼합·방합·반합·육합·관인상생 통관 및 충극 손상 (-10 ~ +10점) */
function calcDynamicAdjustment(
  pillars: PillarSetInput,
  dayEl: FiveElement,
): { score: number; note: string } {
  const branches: EarthlyBranch[] = [
    pillars.year.branch,
    pillars.month.branch,
    pillars.day.branch,
    ...(pillars.hour ? [pillars.hour.branch] : []),
  ];
  const branchSet = new Set<EarthlyBranch>(branches);

  const visibleStems: HeavenlyStem[] = [
    pillars.year.stem,
    pillars.month.stem,
    ...(pillars.hour ? [pillars.hour.stem] : []),
  ];

  let adj = 0;
  const events: string[] = [];

  // 1. 삼합(3지) 또는 반합(왕지 포함 2지)
  let matchedFullTrine = false;
  for (const trine of TRINE_GROUPS) {
    const count = trine.branches.filter((b) => branchSet.has(b)).length;
    if (count === 3) {
      matchedFullTrine = true;
      if (isAllyElement(dayEl, trine.element)) {
        adj += 7;
        events.push(`${trine.label} 아군 국 성립(+7)`);
      } else {
        adj -= 5;
        events.push(`${trine.label} 타군 국 성립(-5)`);
      }
    } else if (count === 2 && branchSet.has(trine.cardinal)) {
      if (isAllyElement(dayEl, trine.element)) {
        adj += 4;
        events.push(`${trine.label.split(" ")[0]} 반합 아군 생조(+4)`);
      } else {
        adj -= 3;
        events.push(`${trine.label.split(" ")[0]} 반합 타군 세력(-3)`);
      }
    }
  }

  // 2. 방합(3지)
  if (!matchedFullTrine) {
    for (const dir of DIRECTIONAL_GROUPS) {
      const count = dir.branches.filter((b) => branchSet.has(b)).length;
      if (count === 3) {
        if (isAllyElement(dayEl, dir.element)) {
          adj += 6;
          events.push(`${dir.label} 방합 아군(+6)`);
        } else {
          adj -= 4;
          events.push(`${dir.label} 방합 타군(-4)`);
        }
      }
    }
  }

  // 3. 인접 지지 육합
  for (let i = 0; i < branches.length - 1; i++) {
    const a = branches[i];
    const b = branches[i + 1];
    if (!a || !b) continue;
    const harm = SIX_HARMONIES.find(
      (h) => (h.pair[0] === a && h.pair[1] === b) || (h.pair[0] === b && h.pair[1] === a),
    );
    if (harm) {
      if (isAllyElement(dayEl, harm.element)) {
        adj += 2;
        events.push(`${harm.label} 아군 보강(+2)`);
      } else {
        adj -= 2;
        events.push(`${harm.label} 타군 결속(-2)`);
      }
    }
  }

  // 4. 관인상생(官印相生) 통관 보정: 관살(극아)과 인성(생아)이 함께 있고 인성이 천간에 투출 시
  const resourceEl = (Object.keys(ELEMENT_GENERATES) as FiveElement[]).find(
    (el) => ELEMENT_GENERATES[el] === dayEl,
  )!;
  const officerEl = (Object.keys(ELEMENT_CONTROLS) as FiveElement[]).find(
    (el) => ELEMENT_CONTROLS[el] === dayEl,
  )!;

  const hasOfficerInChart =
    visibleStems.some((s) => STEM_ELEMENT[s] === officerEl) ||
    branches.some((b) => BRANCH_HIDDEN_DAYS[b].some((h) => STEM_ELEMENT[h.stem] === officerEl));
  const hasResourceExposed = visibleStems.some((s) => STEM_ELEMENT[s] === resourceEl);
  const hasResourceRooted = branches.some((b) => getAllyDays(b, dayEl).mainIsAlly);

  if (hasOfficerInChart && hasResourceExposed && hasResourceRooted) {
    adj += 3;
    events.push("관인상생(官印相生) 천간 통관(+3)");
  }

  // 5. 아군 본기 통근 지지가 인접 지지와 충(沖)으로 깨질 때 감점
  for (let i = 0; i < branches.length - 1; i++) {
    const a = branches[i];
    const b = branches[i + 1];
    if (!a || !b) continue;
    const isClash = SIX_CLASHES.some(
      ([x, y]) => (x === a && y === b) || (x === b && y === a),
    );
    if (isClash) {
      const aAlly = getAllyDays(a, dayEl).mainIsAlly;
      const bAlly = getAllyDays(b, dayEl).mainIsAlly;
      if (aAlly || bAlly) {
        adj -= 4;
        events.push(`${a}${b}충(沖) 아군 뿌리 동요(-4)`);
      }
    }
  }

  const clamped = Math.max(-10, Math.min(10, adj));
  return {
    score: clamped,
    note: events.length > 0 ? `${events.join(", ")} → ${clamped >= 0 ? `+${clamped}` : clamped}점` : "특이 합·충 변형 없음 (0점)",
  };
}

function classifyJeokcheonsuScore(score: number): {
  verdictLevel: StrengthLevel;
  detailGrade: "태강" | "신강" | "중화신강" | "중화신약" | "신약" | "태약";
} {
  if (score >= 80) return { verdictLevel: "태강", detailGrade: "태강" };
  if (score >= 56) return { verdictLevel: "신강", detailGrade: "신강" };
  if (score >= 50) return { verdictLevel: "중화", detailGrade: "중화신강" };
  if (score >= 45) return { verdictLevel: "중화", detailGrade: "중화신약" };
  if (score >= 21) return { verdictLevel: "신약", detailGrade: "신약" };
  return { verdictLevel: "태약", detailGrade: "태약" };
}

export function evaluateJeokcheonsuStrength(pillars: PillarSetInput): JeokcheonsuStrengthEval {
  const dayEl = STEM_ELEMENT[pillars.day.stem];
  const hasHour = Boolean(pillars.hour);

  const r1 = calcDeukRyeong(pillars.month.branch, dayEl);
  const r2 = calcDeukJi(pillars, dayEl);
  const r3 = calcDeukSe(pillars, dayEl);
  const r4 = calcDynamicAdjustment(pillars, dayEl);

  const baseMax = 35 + r2.maxScore + r3.maxScore; // 시주 유무에 따라 100 또는 81
  const rawBase = r1.score + r2.score + r3.score;
  const scaledBase = hasHour ? rawBase : Math.round((rawBase / baseMax) * 90);
  const finalScore = Math.max(0, Math.min(100, scaledBase + r4.score));

  const { verdictLevel, detailGrade } = classifyJeokcheonsuScore(finalScore);

  const factors: Factor[] = [
    {
      label: "신강신약 판정",
      finding: `${detailGrade} (${finalScore}점)`,
      detail: `적천수(滴天髓) 억부·기세 4단계 평가 결과 ${finalScore}점(100점 만점)으로 '${detailGrade}' 판정입니다.${
        hasHour ? "" : " (출생시간 미상으로 삼주 기준 비례 환산 적용)"
      }`,
    },
    {
      label: "① 득령(得令) · 월령 지장간",
      finding: `${r1.score} / 35점`,
      detail: r1.note,
    },
    {
      label: "② 득지(得地) · 지지 통근 깊이",
      finding: `${r2.score} / ${r2.maxScore}점`,
      detail: r2.note,
    },
    {
      label: "③ 득세(得勢) · 천간 투출 세력",
      finding: `${r3.score} / ${r3.maxScore}점`,
      detail: r3.note,
    },
    {
      label: "④ 동태 보정 · 합·충·통관",
      finding: `${r4.score >= 0 ? `+${r4.score}` : r4.score}점`,
      detail: r4.note,
    },
  ];

  return {
    score: finalScore,
    rawScore: rawBase + r4.score,
    maxPossibleScore: baseMax,
    hasHour,
    verdictLevel,
    detailGrade,
    breakdown: {
      deukRyeong: r1.score,
      deukJi: r2.score,
      deukSe: r3.score,
      dynamicAdj: r4.score,
    },
    factors,
  };
}
