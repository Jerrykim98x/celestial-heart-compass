import type { AstrologyAnalysisResult } from "@/lib/astrology/types";
import type { FiveElement, SajuChart } from "@/lib/saju";
import type { SajuCompatibilityResult } from "@/lib/saju/compatibility";
import type { SajuFlowResult } from "@/lib/saju/flow";
import type { ZiweiAnalysisResult } from "@/lib/ziwei/types";

export type ReunionContactStatus = "contacting" | "no_contact" | "sns_only" | "blocked";

export interface ReunionContext {
  breakupYear?: number;
  breakupMonth?: number;
  contactStatus: ReunionContactStatus;
}

export const REUNION_CONTACT_META: Record<
  ReunionContactStatus,
  {
    label: string;
    adjustment: number;
    strategyHeadline: string;
    guidance: string;
  }
> = {
  contacting: {
    label: "연락중",
    adjustment: 5,
    strategyHeadline: "관계 재정립 · 감정 온도 조율 단계",
    guidance:
      "이미 대화 창구가 열려 있으므로 성급하게 재결합 확답을 요구하기보다, 이별 원인이 되었던 패턴이 달라졌음을 일상 대화 속에서 자연스럽게 보여주는 것이 핵심입니다.",
  },
  sns_only: {
    label: "SNS만 연결",
    adjustment: 0,
    strategyHeadline: "간접 신호 유지 · 자연스러운 재접촉 준비 단계",
    guidance:
      "서로의 근황이 열려 있는 상태는 심리적 미련이나 여지가 남아 있음을 뜻합니다. 감정적인 저격·과시성 게시물을 피하고, 차분하고 건강한 일상을 유지하다 상승 월운에 가벼운 안부로 문을 여는 전략이 유리합니다.",
  },
  no_contact: {
    label: "연락하지 않음",
    adjustment: -3,
    strategyHeadline: "냉각기 정리 · 타이밍 선별 재접촉 단계",
    guidance:
      "감정 소모가 멈춘 침묵 구간이므로 무작정 장문의 사과나 해명을 보내면 오히려 경계심이 올라갈 수 있습니다. 최소한의 냉각기를 지킨 뒤 부담 없는 계기나 상승 월운에 맞춰 짧고 담백하게 접촉하는 편이 안전합니다.",
  },
  blocked: {
    label: "차단",
    adjustment: -8,
    strategyHeadline: "완전 냉각 · 자기 회복 및 압박 중단 최우선 단계",
    guidance:
      "차단은 상대가 현재 감정적 과부하를 피하기 위해 세운 방어벽입니다. 다른 계정·지인을 통한 우회 연락은 반감을 고착화하므로 즉시 모든 접근을 멈추고, 운세 흐름이 완화되는 시점까지 개인 컨디션과 일상을 회복하는 데 집중해야 합니다.",
  },
};

export interface ReunionSubjectInput {
  name: string;
  timeUnknown: boolean;
  saju: SajuChart | null;
  ziwei: ZiweiAnalysisResult | null;
  astrology: AstrologyAnalysisResult | null;
}

export interface ReunionDimension {
  label: string;
  score: number;
  maxScore: number;
  summary: string;
}

export interface BreakupTimingDiagnosis {
  provided: boolean;
  yearMonthLabel?: string;
  pillarLabel?: string;
  pattern: "turbulence" | "structural" | "neutral" | "unknown";
  headline: string;
  detail: string;
}

export interface ReunionTimeWindow {
  year: number;
  month: number;
  label: string;
  monthPillar: string;
  score: number;
  tone: "golden" | "favorable" | "neutral" | "caution";
  reasons: string[];
}

export interface ReunionYearOutlook {
  year: number;
  yearPillar: string;
  tone: "rise" | "steady" | "caution";
  score: number;
  summary: string;
}

export interface ReunionAnalysisResult {
  reunionScore: number;
  bondPotentialScore: number;
  contactAdjustment: number;
  grade: string;
  contactStatus: ReunionContactStatus;
  contactStatusLabel: string;
  contactStrategyHeadline: string;
  contactGuidance: string;
  ziweiIncluded: boolean;
  dimensions: ReunionDimension[];
  breakupDiagnosis: BreakupTimingDiagnosis;
  monthlyWindows: ReunionTimeWindow[];
  topGoldenWindows: ReunionTimeWindow[];
  cautionWindows: ReunionTimeWindow[];
  yearlyOutlook: ReunionYearOutlook[];
  highlights: string[];
  cautions: string[];
  summary: string;
}

type HanjaStem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";
type HanjaBranch = "子" | "丑" | "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥";

const HANJA_STEMS: readonly HanjaStem[] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const HANJA_BRANCHES: readonly HanjaBranch[] = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

const HANGUL_TO_HANJA_STEM: Record<string, HanjaStem> = {
  갑: "甲",
  을: "乙",
  병: "丙",
  정: "丁",
  무: "戊",
  기: "己",
  경: "庚",
  신: "辛",
  임: "壬",
  계: "癸",
};

const HANGUL_TO_HANJA_BRANCH: Record<string, HanjaBranch> = {
  자: "子",
  축: "丑",
  인: "寅",
  묘: "卯",
  진: "辰",
  사: "巳",
  오: "午",
  미: "未",
  신: "申",
  유: "酉",
  술: "戌",
  해: "亥",
};

const STEM_ELEMENT: Record<HanjaStem, FiveElement> = {
  甲: "wood",
  乙: "wood",
  丙: "fire",
  丁: "fire",
  戊: "earth",
  己: "earth",
  庚: "metal",
  辛: "metal",
  壬: "water",
  癸: "water",
};

const BRANCH_ELEMENT: Record<HanjaBranch, FiveElement> = {
  子: "water",
  丑: "earth",
  寅: "wood",
  卯: "wood",
  辰: "earth",
  巳: "fire",
  午: "fire",
  未: "earth",
  申: "metal",
  酉: "metal",
  戌: "earth",
  亥: "water",
};

const EL_KO: Record<FiveElement, string> = {
  wood: "목(木)",
  fire: "화(火)",
  earth: "토(土)",
  metal: "금(金)",
  water: "수(水)",
};

const STEM_HARMONIES: [HanjaStem, HanjaStem, string][] = [
  ["甲", "己", "갑기합토"],
  ["乙", "庚", "을경합금"],
  ["丙", "辛", "병신합수"],
  ["丁", "壬", "정임합목"],
  ["戊", "癸", "무계합화"],
];

const SIX_HARMONIES: [HanjaBranch, HanjaBranch, string][] = [
  ["子", "丑", "자축육합"],
  ["寅", "亥", "인해육합"],
  ["卯", "戌", "묘술육합"],
  ["辰", "酉", "진유육합"],
  ["巳", "申", "사신육합"],
  ["午", "未", "오미육합"],
];

const TRINE_GROUPS: { branches: [HanjaBranch, HanjaBranch, HanjaBranch]; label: string }[] = [
  { branches: ["申", "子", "辰"], label: "신자진 삼합" },
  { branches: ["亥", "卯", "未"], label: "해묘미 삼합" },
  { branches: ["寅", "午", "戌"], label: "인오술 삼합" },
  { branches: ["巳", "酉", "丑"], label: "사유축 삼합" },
];

const SIX_CLASHES: [HanjaBranch, HanjaBranch, string][] = [
  ["子", "午", "자오충"],
  ["丑", "未", "축미충"],
  ["寅", "申", "인신충"],
  ["卯", "酉", "묘유충"],
  ["辰", "戌", "진술충"],
  ["巳", "亥", "사해충"],
];

const BRANCH_HARMS: [HanjaBranch, HanjaBranch, string][] = [
  ["子", "未", "자미해"],
  ["丑", "午", "축오해"],
  ["寅", "巳", "인사해"],
  ["卯", "辰", "묘진해"],
  ["申", "亥", "신해해"],
  ["酉", "戌", "유술해"],
];

const BRANCH_PUNISHMENTS: [HanjaBranch, HanjaBranch, string][] = [
  ["寅", "巳", "인사형"],
  ["巳", "申", "사신형"],
  ["寅", "申", "인신형"],
  ["丑", "戌", "축술형"],
  ["戌", "未", "술미형"],
  ["丑", "未", "축미형"],
  ["子", "卯", "자묘형"],
];

function normStem(v: string): HanjaStem | null {
  if (v in STEM_ELEMENT) return v as HanjaStem;
  return HANGUL_TO_HANJA_STEM[v] ?? null;
}

function normBranch(v: string): HanjaBranch | null {
  if (v in BRANCH_ELEMENT) return v as HanjaBranch;
  return HANGUL_TO_HANJA_BRANCH[v] ?? null;
}

function pairMatches<T>(a: T, b: T, pairs: [T, T, string][]): string | null {
  for (const [x, y, label] of pairs) {
    if ((a === x && b === y) || (a === y && b === x)) return label;
  }
  return null;
}

function isTrinePair(a: HanjaBranch, b: HanjaBranch): string | null {
  if (a === b) return null;
  for (const g of TRINE_GROUPS) {
    if (g.branches.includes(a) && g.branches.includes(b)) {
      return g.label;
    }
  }
  return null;
}

function getYearGanZhi(year: number): { stem: HanjaStem; branch: HanjaBranch; label: string } {
  const sIdx = (((year - 4) % 10) + 10) % 10;
  const bIdx = (((year - 4) % 12) + 12) % 12;
  const stem = HANJA_STEMS[sIdx] ?? "甲";
  const branch = HANJA_BRANCHES[bIdx] ?? "子";
  return { stem, branch, label: `${stem}${branch}` };
}

/** 양력 연·월 기준 절기 대표 월건 산출 (오호둔월법 적용, 1월은 전년도 丑월 기준) */
function getMonthGanZhi(year: number, month: number): { stem: HanjaStem; branch: HanjaBranch; label: string } {
  const solarYear = month === 1 ? year - 1 : year;
  const yearStemIdx = (((solarYear - 4) % 10) + 10) % 10;
  // month 2 -> 寅(offset 0), month 3 -> 卯(1), ..., month 12 -> 子(10), month 1 -> 丑(11)
  const monthOffset = month === 1 ? 11 : month - 2;
  const startStemByYearGroup = [2, 4, 6, 8, 0]; // 甲己->丙(2), 乙庚->戊(4), 丙辛->庚(6), 丁壬->壬(8), 戊癸->甲(0)
  const firstMonthStemIdx = startStemByYearGroup[yearStemIdx % 5] ?? 2;

  const stem = HANJA_STEMS[(firstMonthStemIdx + monthOffset) % 10] ?? "丙";
  const branch = HANJA_BRANCHES[(2 + monthOffset) % 12] ?? "寅";
  return { stem, branch, label: `${stem}${branch}` };
}

interface ExtractedChart {
  dayStem: HanjaStem | null;
  dayBranch: HanjaBranch | null;
  monthBranch: HanjaBranch | null;
  allElements: Set<FiveElement>;
  yong: FiveElement | null;
  hee: FiveElement[];
  gi: FiveElement[];
}

function extractChart(saju: SajuChart | null): ExtractedChart {
  const allElements = new Set<FiveElement>();
  if (!saju) {
    return { dayStem: null, dayBranch: null, monthBranch: null, allElements, yong: null, hee: [], gi: [] };
  }

  const pillars = [saju.pillars.year, saju.pillars.month, saju.pillars.day, saju.pillars.hour];
  for (const p of pillars) {
    if (p.status === "computed") {
      const s = normStem(p.value.stem);
      const b = normBranch(p.value.branch);
      if (s) allElements.add(STEM_ELEMENT[s]);
      if (b) allElements.add(BRANCH_ELEMENT[b]);
    }
  }

  const dayStem = saju.pillars.day.status === "computed" ? normStem(saju.pillars.day.value.stem) : null;
  const dayBranch = saju.pillars.day.status === "computed" ? normBranch(saju.pillars.day.value.branch) : null;
  const monthBranch = saju.pillars.month.status === "computed" ? normBranch(saju.pillars.month.value.branch) : null;

  const ug = saju.usefulGod.status === "computed" ? saju.usefulGod.value.result : null;
  const yong = ug && ug.yong.status === "computed" ? ug.yong.value : null;
  const hee = ug && ug.hee.status === "computed" ? ug.hee.value : [];
  const gi = ug && ug.gi.status === "computed" ? ug.gi.value : [];

  return { dayStem, dayBranch, monthBranch, allElements, yong, hee, gi };
}

function getAstroElementAffinity(a: AstrologyAnalysisResult | null, b: AstrologyAnalysisResult | null): {
  score: number;
  note: string;
} {
  if (!a || !b) {
    return { score: 8, note: "서양 점성술 원소 데이터가 일부 누락되어 기본 중립 점수를 적용했습니다." };
  }

  const elA = a.dominantElement;
  const elB = b.dominantElement;
  const compatiblePairs = new Set(["fire-air", "air-fire", "earth-water", "water-earth"]);

  let score = 9;
  let note = `양측 지배 원소(${elA} × ${elB})의 정서적 온도 차를 조율할 여지가 있습니다.`;

  if (elA === elB) {
    score = 13;
    note = `두 사람의 핵심 원소가 동일해 이별 후에도 서로의 감정 리듬과 생각을 직관적으로 이해하는 힘이 강합니다.`;
  } else if (compatiblePairs.has(`${elA}-${elB}`)) {
    score = 12;
    note = `두 사람의 핵심 원소가 상호 보완 조합으로, 대화가 다시 열릴 때 정서적 공감이 빠르게 회복되는 구조입니다.`;
  }

  if (a.moonSign === b.moonSign) {
    score = Math.min(15, score + 2);
    note += ` 특히 달 별자리(${a.moonSign})가 같아 무의식적 애착과 미련이 깊게 남습니다.`;
  }

  return { score, note };
}

function diagnoseBreakupTiming(
  ctx: ReunionContext,
  a: ExtractedChart,
  b: ExtractedChart,
  nameA: string,
  nameB: string,
): BreakupTimingDiagnosis {
  if (!ctx.breakupYear || !ctx.breakupMonth) {
    return {
      provided: false,
      pattern: "unknown",
      headline: "이별 시점 미입력 (원국 구조 중심으로 분석)",
      detail: "이별한 연·월을 입력하면 당시 세운·월운이 두 사람의 배우자궁에 미친 충·형 파동 여부를 정밀 진단합니다.",
    };
  }

  const yGz = getYearGanZhi(ctx.breakupYear);
  const mGz = getMonthGanZhi(ctx.breakupYear, ctx.breakupMonth);
  const ymLabel = `${ctx.breakupYear}년 ${ctx.breakupMonth}월`;
  const pillarLabel = `${yGz.label}년 ${mGz.label}월`;

  const turbulenceNotes: string[] = [];

  const checkTransit = (branch: HanjaBranch, scope: string, chart: ExtractedChart, name: string) => {
    if (!chart.dayBranch) return;
    const clash = pairMatches(branch, chart.dayBranch, SIX_CLASHES);
    if (clash) turbulenceNotes.push(`${scope}(${branch})가 ${name}님 일지(${chart.dayBranch})와 ${clash}`);
    const punish = pairMatches(branch, chart.dayBranch, BRANCH_PUNISHMENTS);
    if (punish) turbulenceNotes.push(`${scope}(${branch})가 ${name}님 일지(${chart.dayBranch})와 ${punish}`);
    const harm = pairMatches(branch, chart.dayBranch, BRANCH_HARMS);
    if (harm) turbulenceNotes.push(`${scope}(${branch})가 ${name}님 일지(${chart.dayBranch})와 ${harm}`);
  };

  checkTransit(yGz.branch, "이별 연운", a, nameA);
  checkTransit(yGz.branch, "이별 연운", b, nameB);
  checkTransit(mGz.branch, "이별 월운", a, nameA);
  checkTransit(mGz.branch, "이별 월운", b, nameB);

  const uniqueNotes = [...new Set(turbulenceNotes)].slice(0, 3);

  if (uniqueNotes.length >= 1) {
    return {
      provided: true,
      yearMonthLabel: ymLabel,
      pillarLabel,
      pattern: "turbulence",
      headline: "외부 운세 파동(충·형·해)이 겹친 시점의 이별",
      detail: `${ymLabel}(${pillarLabel})은 ${uniqueNotes.join(", ")} 작용이 겹쳐 감정 기복과 오해가 평소보다 증폭되기 쉬웠던 구간입니다. 본질적인 애정 고갈보다 시기적 압박이 이별을 앞당겼을 가능성이 있어, 파동이 가라앉는 시기에 재평가 여지가 생깁니다.`,
    };
  }

  return {
    provided: true,
    yearMonthLabel: ymLabel,
    pillarLabel,
    pattern: "structural",
    headline: "외부 충·형보다는 누적된 관계 패턴에 의한 이별",
    detail: `${ymLabel}(${pillarLabel})에는 양측 일지를 직접 타격하는 강한 충·형 파동이 두드러지지 않았습니다. 우발적 사고보다는 평소 소통 방식·기대치·가치관 차이가 서서히 누적되어 결정되었을 가능성이 높으므로, 재접촉 시에는 분위기 전환보다 실질적인 태도 변화가 필수입니다.`,
  };
}

function classifyReunionGrade(score: number): string {
  if (score >= 82) return "강한 재회 인연 · 재결합 유력";
  if (score >= 68) return "높은 재회 여지 · 타이밍 활용 유리";
  if (score >= 54) return "중립 · 전략적 접근과 변화 필요";
  if (score >= 40) return "신중 구간 · 장기 냉각 및 재정비 우선";
  return "낮은 단기 재회운 · 자기 회복 최우선";
}

export function calculateReunionAnalysis(
  first: ReunionSubjectInput,
  second: ReunionSubjectInput,
  compatibility: SajuCompatibilityResult | null,
  flow: SajuFlowResult | null,
  context: ReunionContext,
  nowDate: Date = new Date(),
): ReunionAnalysisResult {
  const a = extractChart(first.saju);
  const b = extractChart(second.saju);

  const highlights: string[] = [];
  const cautions: string[] = [];

  // 1. 인연 결속력 (35점 만점)
  let bondScore = compatibility ? Math.round((compatibility.score / 100) * 18) : 11;
  const bondNotes: string[] = [];

  if (a.dayStem && b.dayStem) {
    const stemHarm = pairMatches(a.dayStem, b.dayStem, STEM_HARMONIES);
    if (stemHarm) {
      bondScore += 6;
      bondNotes.push(`일간 ${stemHarm} 성립`);
      highlights.push(`두 사람의 일간이 ${stemHarm}으로 묶여 이별 후에도 무의식적 끌림이 길게 남습니다.`);
    }
  }
  if (a.dayBranch && b.dayBranch) {
    const sixHarm = pairMatches(a.dayBranch, b.dayBranch, SIX_HARMONIES);
    const trine = isTrinePair(a.dayBranch, b.dayBranch);
    if (sixHarm) {
      bondScore += 7;
      bondNotes.push(`일지 ${sixHarm}`);
      highlights.push(`배우자궁(일지)이 ${sixHarm}으로 맞물려 정서적 친밀감과 미련이 강하게 유지됩니다.`);
    } else if (trine) {
      bondScore += 5;
      bondNotes.push(`일지 ${trine}`);
      highlights.push(`배우자궁이 ${trine}으로 연결되어 다시 만났을 때 생활 호흡을 되찾기 수월합니다.`);
    }
  }
  if (a.yong && b.allElements.has(a.yong)) {
    bondScore += 3;
    bondNotes.push(`${first.name}님 용신(${EL_KO[a.yong]}) 보완`);
  }
  if (b.yong && a.allElements.has(b.yong)) {
    bondScore += 3;
    bondNotes.push(`${second.name}님 용신(${EL_KO[b.yong]}) 보완`);
  }
  bondScore = Math.max(8, Math.min(35, bondScore));

  // 2. 이별 시점 진단 및 갈등 회복 탄력성 (20점 만점)
  const breakupDiagnosis = diagnoseBreakupTiming(context, a, b, first.name, second.name);
  let resilienceScore = 15;
  const resilienceNotes: string[] = [];

  const natalDayClash = a.dayBranch && b.dayBranch ? pairMatches(a.dayBranch, b.dayBranch, SIX_CLASHES) : null;
  const natalDayPunish = a.dayBranch && b.dayBranch ? pairMatches(a.dayBranch, b.dayBranch, BRANCH_PUNISHMENTS) : null;
  const natalDayHarm = a.dayBranch && b.dayBranch ? pairMatches(a.dayBranch, b.dayBranch, BRANCH_HARMS) : null;

  if (natalDayClash) {
    resilienceScore -= 5;
    resilienceNotes.push(`일지 ${natalDayClash}`);
    cautions.push(`양측 배우자궁에 ${natalDayClash}이 있어, 같은 갈등 주제가 반복되지 않도록 명확한 대화 규칙이 필요합니다.`);
  }
  if (natalDayPunish) {
    resilienceScore -= 3;
    resilienceNotes.push(`일지 ${natalDayPunish}`);
    cautions.push(`배우자궁 ${natalDayPunish} 구조로 인해 서운함이 자존심 싸움으로 번지기 쉬우니 감정 표현 톤을 낮추어야 합니다.`);
  }
  if (natalDayHarm) {
    resilienceScore -= 2;
    resilienceNotes.push(`일지 ${natalDayHarm}`);
  }
  if (breakupDiagnosis.pattern === "turbulence") {
    resilienceScore += 3;
    resilienceNotes.push("이별 시점 일시적 충·형 파동 감지(회복 여지 +3)");
    highlights.push(`${breakupDiagnosis.yearMonthLabel} 이별이 시기적 충·형 파동과 겹쳐 있어, 운이 풀리는 구간에 재평가 기회가 열립니다.`);
  }
  resilienceScore = Math.max(4, Math.min(20, resilienceScore));

  // 3. 향후 12개월 월운 타이밍 & 3년 세운 스캔 (30점 만점)
  const startYear = nowDate.getFullYear();
  const startMonth = nowDate.getMonth() + 1;
  const monthlyWindows: ReunionTimeWindow[] = [];

  for (let offset = 1; offset <= 12; offset++) {
    const totalMonth = startMonth - 1 + offset;
    const y = startYear + Math.floor(totalMonth / 12);
    const m = (totalMonth % 12) + 1;
    const gz = getMonthGanZhi(y, m);
    const mStemEl = STEM_ELEMENT[gz.stem];
    const mBranchEl = BRANCH_ELEMENT[gz.branch];

    let mScore = 55;
    const reasons: string[] = [];

    const checkMonthSide = (chart: ExtractedChart, name: string) => {
      if (chart.dayBranch) {
        const harm = pairMatches(gz.branch, chart.dayBranch, SIX_HARMONIES);
        const trine = isTrinePair(gz.branch, chart.dayBranch);
        const clash = pairMatches(gz.branch, chart.dayBranch, SIX_CLASHES);
        const punish = pairMatches(gz.branch, chart.dayBranch, BRANCH_PUNISHMENTS);

        if (harm) {
          mScore += 14;
          reasons.push(`${name}님 배우자궁 ${harm} (인연 합동)`);
        } else if (trine) {
          mScore += 9;
          reasons.push(`${name}님 배우자궁 ${trine}`);
        }
        if (clash) {
          mScore -= 12;
          reasons.push(`${name}님 배우자궁 ${clash} (감정 예민)`);
        } else if (punish) {
          mScore -= 6;
          reasons.push(`${name}님 배우자궁 ${punish} 주의`);
        }
      }
      if (chart.dayStem) {
        const sHarm = pairMatches(gz.stem, chart.dayStem, STEM_HARMONIES);
        if (sHarm) {
          mScore += 8;
          reasons.push(`${name}님 일간 ${sHarm} (연락·관심 유입)`);
        }
      }
      if (chart.yong && (mStemEl === chart.yong || mBranchEl === chart.yong)) {
        mScore += 7;
        reasons.push(`${name}님 용신 ${EL_KO[chart.yong]} 유입`);
      } else if (chart.hee.includes(mStemEl) || chart.hee.includes(mBranchEl)) {
        mScore += 3;
      }
    };

    checkMonthSide(a, first.name);
    checkMonthSide(b, second.name);

    // 원국 일지 충이 있는 경우, 한쪽 일지와 육합하여 충을 해소(해충)하면 가점
    if (natalDayClash && a.dayBranch && b.dayBranch) {
      const resolvesA = pairMatches(gz.branch, a.dayBranch, SIX_HARMONIES);
      const resolvesB = pairMatches(gz.branch, b.dayBranch, SIX_HARMONIES);
      if (resolvesA || resolvesB) {
        mScore += 6;
        reasons.push("원국 배우자궁 갈등 완화(해충 작용)");
      }
    }

    const clampedScore = Math.max(20, Math.min(98, mScore));
    const tone: ReunionTimeWindow["tone"] =
      clampedScore >= 76 ? "golden" : clampedScore >= 64 ? "favorable" : clampedScore <= 46 ? "caution" : "neutral";

    monthlyWindows.push({
      year: y,
      month: m,
      label: `${y}년 ${m}월`,
      monthPillar: `${gz.label}월`,
      score: clampedScore,
      tone,
      reasons: reasons.length > 0 ? [...new Set(reasons)].slice(0, 3) : ["큰 충·합 없이 차분하게 감정을 정리하는 평온 구간"],
    });
  }

  const sortedBest = [...monthlyWindows].sort((x, y) => y.score - x.score);
  const topGoldenWindows = sortedBest.slice(0, 3);
  const cautionWindows = [...monthlyWindows]
    .filter((w) => w.tone === "caution")
    .sort((x, y) => x.score - y.score)
    .slice(0, 2);

  // 향후 3년 연도별 세운 흐름
  const yearlyOutlook: ReunionYearOutlook[] = [];
  for (let dy = 0; dy < 3; dy++) {
    const y = startYear + dy;
    const yGz = getYearGanZhi(y);
    let yScore = 58;
    const yNotes: string[] = [];

    for (const [chart, name] of [
      [a, first.name],
      [b, second.name],
    ] as const) {
      if (chart.dayBranch) {
        const harm = pairMatches(yGz.branch, chart.dayBranch, SIX_HARMONIES);
        const trine = isTrinePair(yGz.branch, chart.dayBranch);
        const clash = pairMatches(yGz.branch, chart.dayBranch, SIX_CLASHES);
        if (harm) {
          yScore += 12;
          yNotes.push(`${name}님 일지 ${harm}`);
        } else if (trine) {
          yScore += 7;
          yNotes.push(`${name}님 일지 ${trine}`);
        }
        if (clash) {
          yScore -= 10;
          yNotes.push(`${name}님 일지 ${clash}`);
        }
      }
      if (chart.yong && (STEM_ELEMENT[yGz.stem] === chart.yong || BRANCH_ELEMENT[yGz.branch] === chart.yong)) {
        yScore += 6;
        yNotes.push(`${name}님 용신 ${EL_KO[chart.yong]} 지원`);
      }
    }

    const clampedY = Math.max(25, Math.min(95, yScore));
    const tone: ReunionYearOutlook["tone"] = clampedY >= 68 ? "rise" : clampedY <= 48 ? "caution" : "steady";
    yearlyOutlook.push({
      year: y,
      yearPillar: `${yGz.label}년`,
      tone,
      score: clampedY,
      summary:
        yNotes.length > 0
          ? `${yNotes.join(", ")} 흐름이 작용하는 해입니다.`
          : "급격한 외부 변수보다 두 사람의 의지와 소통 습관이 관계 향방을 좌우하는 해입니다.",
    });
  }

  const avgTop3 =
    topGoldenWindows.reduce((acc, w) => acc + w.score, 0) / Math.max(1, topGoldenWindows.length);
  const risingMonthsCount = monthlyWindows.filter((w) => w.tone === "golden" || w.tone === "favorable").length;
  const timingScore = Math.max(8, Math.min(30, Math.round((avgTop3 / 100) * 24 + Math.min(6, risingMonthsCount))));

  if (topGoldenWindows[0]) {
    highlights.push(
      `향후 12개월 중 가장 강한 재접촉 골든타임은 ${topGoldenWindows[0].label}(${topGoldenWindows[0].monthPillar})입니다.`,
    );
  }

  // 4. 자미두수·서양 점성술 정서 교차 (15점 만점)
  const astroAff = getAstroElementAffinity(first.astrology, second.astrology);
  const ziweiIncluded = Boolean(first.ziwei && second.ziwei && !first.timeUnknown && !second.timeUnknown);
  let crossScore = astroAff.score;
  let crossSummary = astroAff.note;

  if (ziweiIncluded && first.ziwei && second.ziwei) {
    const spouseA = first.ziwei.palaces.find((p) => p.name === "부처궁");
    const spouseB = second.ziwei.palaces.find((p) => p.name === "부처궁");
    crossSummary += ` 자미두수 부처궁(${spouseA?.palaceGanZhi ?? ""} × ${spouseB?.palaceGanZhi ?? ""}) 교차 근거도 함께 반영되었습니다.`;
  } else {
    crossSummary += " (출생시간 미상 포함으로 자미두수 쌍방 명반은 추측 없이 생략하고 점성술 확정치 기준으로 산출했습니다.)";
  }
  crossScore = Math.max(4, Math.min(15, crossScore));

  // 5. 총점 및 연락 상태 보정
  const bondPotentialScore = Math.max(15, Math.min(100, bondScore + resilienceScore + timingScore + crossScore));
  const contactMeta = REUNION_CONTACT_META[context.contactStatus];
  const reunionScore = Math.max(10, Math.min(98, bondPotentialScore + contactMeta.adjustment));
  const grade = classifyReunionGrade(reunionScore);

  if (context.contactStatus === "blocked") {
    cautions.unshift("현재 '차단' 상태이므로 운세 타이밍과 무관하게 즉각적인 우회 연락이나 감정 압박을 중단해야 합니다.");
  } else if (context.contactStatus === "no_contact") {
    cautions.push("연락이 끊긴 상태에서는 감정이 정리된 뒤 상승 월운에 맞춰 짧고 부담 없는 안부로 접근하는 것이 유리합니다.");
  }

  const dimensions: ReunionDimension[] = [
    {
      label: "남은 인연 결속력",
      score: bondScore,
      maxScore: 35,
      summary:
        bondNotes.length > 0
          ? `${bondNotes.join(", ")} 등 두 사람 사이의 기본 인연 자석력이 작동하고 있습니다.`
          : "원국 일주와 오행 배합을 기준으로 산출한 기본 정서 결속력입니다.",
    },
    {
      label: "갈등 회복 탄력성",
      score: resilienceScore,
      maxScore: 20,
      summary:
        resilienceNotes.length > 0
          ? resilienceNotes.join(" · ")
          : "배우자궁에 치명적인 충·형이 적어 대화 방식만 보완하면 관계 회복 탄력성이 안정적입니다.",
    },
    {
      label: "향후 12개월·3년 타이밍",
      score: timingScore,
      maxScore: 30,
      summary: `향후 12개월 중 유리한 재접촉 구간이 ${risingMonthsCount}개월 포착되며, 최우선 시기는 ${topGoldenWindows[0]?.label ?? "상승 월운"}입니다.`,
    },
    {
      label: ziweiIncluded ? "자미두수·점성술 정서 교차" : "서양 점성술 정서 교차",
      score: crossScore,
      maxScore: 15,
      summary: crossSummary,
    },
  ];

  const summary = [
    `${first.name}님과 ${second.name}님의 명리·점성 인연 잠재력은 ${bondPotentialScore}점이며, 현재 '${contactMeta.label}' 상태(${contactMeta.adjustment >= 0 ? `+${contactMeta.adjustment}` : contactMeta.adjustment}점)를 반영한 종합 재회 지수는 ${reunionScore}점(${grade})입니다.`,
    breakupDiagnosis.provided ? breakupDiagnosis.headline + "으로 진단됩니다." : null,
    topGoldenWindows[0]
      ? `향후 1년 중 재접촉과 오해 해소에 가장 유리한 시기는 ${topGoldenWindows[0].label}(${topGoldenWindows[0].monthPillar})입니다.`
      : null,
    flow ? `장기 10년 공동 리듬상 상승 구간은 ${flow.toneCounts.rise}년으로 나타납니다.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    reunionScore,
    bondPotentialScore,
    contactAdjustment: contactMeta.adjustment,
    grade,
    contactStatus: context.contactStatus,
    contactStatusLabel: contactMeta.label,
    contactStrategyHeadline: contactMeta.strategyHeadline,
    contactGuidance: contactMeta.guidance,
    ziweiIncluded,
    dimensions,
    breakupDiagnosis,
    monthlyWindows,
    topGoldenWindows,
    cautionWindows,
    yearlyOutlook,
    highlights: [...new Set(highlights)].slice(0, 4),
    cautions: [...new Set(cautions)].slice(0, 4),
    summary,
  };
}
