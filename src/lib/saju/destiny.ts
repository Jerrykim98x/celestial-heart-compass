import type { AstrologyAnalysisResult } from "@/lib/astrology/types";
import type { BirthInfo } from "@/lib/domain/types";
import type { FiveElement, SajuChart } from "@/lib/saju";
import type { SajuFlowResult } from "@/lib/saju/flow";
import type { ZiweiAnalysisResult } from "@/lib/ziwei/types";

export interface DestinySubjectInput {
  info: BirthInfo;
  saju: SajuChart | null;
  ziwei: ZiweiAnalysisResult | null;
  astrology: AstrologyAnalysisResult | null;
}

export interface DestinyTimeWindow {
  year: number;
  month: number;
  label: string;
  monthPillar: string;
  score: number;
  tone: "golden" | "favorable" | "neutral" | "caution";
  tags: string[];
  reasons: string[];
}

export interface DestinyYearOutlook {
  year: number;
  yearPillar: string;
  tone: "rise" | "steady" | "caution";
  score: number;
  summary: string;
}

export interface MeetingChannel {
  id: string;
  title: string;
  probability: number;
  places: string[];
  basis: string;
  actionTip: string;
}

export interface PartnerProfileHint {
  headline: string;
  traits: string[];
  vibeSummary: string;
}

export interface DestinyAnalysisResult {
  entryScore: number;
  grade: string;
  spouseStarLabel: string;
  spouseStarElementKo: string;
  peachBlossomBranch: string | null;
  travelStarBranch: string | null;
  ziweiIncluded: boolean;
  topGoldenWindows: DestinyTimeWindow[];
  cautionWindows: DestinyTimeWindow[];
  monthlyWindows: DestinyTimeWindow[];
  yearlyOutlook: DestinyYearOutlook[];
  meetingChannels: MeetingChannel[];
  partnerProfile: PartnerProfileHint;
  highlights: string[];
  cautions: string[];
  summary: string;
}

type HanjaStem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";
type HanjaBranch = "子" | "丑" | "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥";
type PillarSlot = "year" | "month" | "day" | "hour";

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

const ELEMENT_CONTROLS: Record<FiveElement, FiveElement> = {
  wood: "earth",
  earth: "water",
  water: "fire",
  fire: "metal",
  metal: "wood",
};

const ELEMENT_CONTROLLED_BY: Record<FiveElement, FiveElement> = {
  wood: "metal",
  fire: "water",
  earth: "wood",
  metal: "fire",
  water: "earth",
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

const TRINE_GROUPS: { branches: [HanjaBranch, HanjaBranch, HanjaBranch]; peach: HanjaBranch; travel: HanjaBranch; label: string }[] = [
  { branches: ["申", "子", "辰"], peach: "酉", travel: "寅", label: "신자진 삼합" },
  { branches: ["亥", "卯", "未"], peach: "子", travel: "巳", label: "해묘미 삼합" },
  { branches: ["寅", "午", "戌"], peach: "卯", travel: "申", label: "인오술 삼합" },
  { branches: ["巳", "酉", "丑"], peach: "午", travel: "亥", label: "사유축 삼합" },
];

const SIX_CLASHES: [HanjaBranch, HanjaBranch, string][] = [
  ["子", "午", "자오충"],
  ["丑", "未", "축미충"],
  ["寅", "申", "인신충"],
  ["卯", "酉", "묘유충"],
  ["辰", "戌", "진술충"],
  ["巳", "亥", "사해충"],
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
    if (g.branches.includes(a) && g.branches.includes(b)) return g.label;
  }
  return null;
}

function getPeachAndTravel(branch: HanjaBranch | null): { peach: HanjaBranch | null; travel: HanjaBranch | null } {
  if (!branch) return { peach: null, travel: null };
  const found = TRINE_GROUPS.find((g) => g.branches.includes(branch));
  return found ? { peach: found.peach, travel: found.travel } : { peach: null, travel: null };
}

function getYearGanZhi(year: number): { stem: HanjaStem; branch: HanjaBranch; label: string } {
  const sIdx = (((year - 4) % 10) + 10) % 10;
  const bIdx = (((year - 4) % 12) + 12) % 12;
  const stem = HANJA_STEMS[sIdx] ?? "甲";
  const branch = HANJA_BRANCHES[bIdx] ?? "子";
  return { stem, branch, label: `${stem}${branch}` };
}

function getMonthGanZhi(year: number, month: number): { stem: HanjaStem; branch: HanjaBranch; label: string } {
  const solarYear = month === 1 ? year - 1 : year;
  const yearStemIdx = (((solarYear - 4) % 10) + 10) % 10;
  const monthOffset = month === 1 ? 11 : month - 2;
  const startStemByYearGroup = [2, 4, 6, 8, 0];
  const firstMonthStemIdx = startStemByYearGroup[yearStemIdx % 5] ?? 2;

  const stem = HANJA_STEMS[(firstMonthStemIdx + monthOffset) % 10] ?? "丙";
  const branch = HANJA_BRANCHES[(2 + monthOffset) % 12] ?? "寅";
  return { stem, branch, label: `${stem}${branch}` };
}

function parseHouseNumber(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const digits = raw.replace(/[^0-9]/g, "");
    if (digits) {
      const n = Number(digits);
      if (n >= 1 && n <= 12) return n;
    }
  }
  return null;
}

function classifyDestinyGrade(score: number): string {
  if (score >= 82) return "강한 인연 진입기 · 만남 성사 유력";
  if (score >= 68) return "활발한 인연 상승기 · 적극 활동 유리";
  if (score >= 54) return "점진적 인연 축적기 · 반경 확장 추천";
  return "내실 정비 구간 · 타이밍 선별 접근";
}

function buildPartnerProfile(
  spouseEl: FiveElement | null,
  astrology: AstrologyAnalysisResult | null,
  ziwei: ZiweiAnalysisResult | null,
  gender: BirthInfo["gender"],
): PartnerProfileHint {
  const elementProfiles: Record<FiveElement, { headline: string; traits: string[]; vibe: string }> = {
    wood: {
      headline: "성장 욕구가 뚜렷하고 진취적인 기획·전문가형 인연",
      traits: [
        "자기 목표와 배움에 성실하며 미래 비전이 분명한 사람",
        "솔직하고 담백한 대화 스타일로 함께 성장하는 연애 선호",
        "교육·기획·콘텐츠·디자인·스타트업·전문직 계열과 인연 강세",
      ],
      vibe: "처음에는 담백하고 성실한 인상으로 다가오지만, 대화가 이어질수록 배울 점이 많고 긍정적인 자극을 주는 인연입니다.",
    },
    fire: {
      headline: "밝은 에너지와 표현력이 매력적인 감성·소통형 인연",
      traits: [
        "분위기를 자연스럽게 이끌고 감정 표현이 솔직한 사람",
        "취향과 센스가 뛰어나며 함께 있을 때 웃음이 많아지는 타입",
        "마케팅·미디어·예술·브랜딩·요식/호스피탈리티 분야와 인연 강세",
      ],
      vibe: "첫 만남부터 어색함을 부드럽게 풀어주는 따뜻한 에너지를 지녔으며, 호감이 생기면 비교적 분명하게 신호를 보냅니다.",
    },
    earth: {
      headline: "신뢰감과 생활력이 단단한 안정·동반자형 인연",
      traits: [
        "말보다 행동으로 신의를 지키며 감정 기복이 적은 사람",
        "현실 감각이 뛰어나 연애를 넘어 장기적인 미래를 함께 그리기 좋은 타입",
        "금융·부동산·공공·경영지원·유통·안정적 자영업 분야와 인연 강세",
      ],
      vibe: "화려한 이벤트보다 묵묵한 배려와 일관된 태도로 마음을 열어주며, 시간이 지날수록 편안함과 신뢰가 깊어집니다.",
    },
    metal: {
      headline: "원칙과 실속을 갖춘 세련된 프로페셔널형 인연",
      traits: [
        "공사 구분이 명확하고 자기 관리가 철저한 깔끔한 인상",
        "처음엔 신중하고 차분하지만 내 사람에게는 책임감이 강한 타입",
        "법률·금융·엔지니어링·IT·의료·전문 기술직 분야와 인연 강세",
      ],
      vibe: "선명한 가치관과 단정한 매력을 지니고 있어, 가벼운 만남보다 서로 존중하는 어른스러운 연애로 이어지기 쉽습니다.",
    },
    water: {
      headline: "깊은 공감력과 유연한 지혜를 지닌 감수성·지성형 인연",
      traits: [
        "눈치가 빠르고 상대의 속마음을 섬세하게 헤아리는 사람",
        "유연한 사고와 유머 감각을 갖춰 대화가 밤새 이어지는 타입",
        "IT·연구·무역·여행·음악/문화·상담·자유 전문직 분야와 인연 강세",
      ],
      vibe: "편안한 대화 속에서 자연스럽게 스며드는 매력이 크며, 지적인 호기심과 정서적 교감을 동시에 채워주는 인연입니다.",
    },
  };

  const base = spouseEl
    ? elementProfiles[spouseEl]
    : {
        headline: "서로의 일상을 존중하며 자연스럽게 스며드는 균형형 인연",
        traits: [
          "대화의 결이 맞고 정서적 안정감을 주는 성숙한 태도",
          "각자의 영역을 존중하면서도 핵심 가치관이 통하는 타입",
          "일상 동선과 취향 공유를 통해 서서히 깊어지는 인연",
        ],
        vibe: "서두르기보다 자연스러운 대화와 신뢰를 바탕으로 오래가는 관계로 발전할 가능성이 높습니다.",
      };

  const extraTraits = [...base.traits];
  const venus = astrology?.placements.find((p) => p.id === "venus");
  const mars = astrology?.placements.find((p) => p.id === "mars");
  if (gender === "male" && venus) {
    extraTraits.push(`점성술 금성(${venus.sign}) 코드상 ${venus.sign.replace(/^.\s/, "")} 특유의 매력과 감성에 강하게 끌립니다.`);
  } else if (gender === "female" && mars) {
    extraTraits.push(`점성술 화성(${mars.sign}) 코드상 ${mars.sign.replace(/^.\s/, "")} 특유의 추진력과 분위기에 매력을 느낍니다.`);
  }

  const spousePalace = ziwei?.palaces.find((p) => p.name === "부처궁");
  if (spousePalace && spousePalace.stars.length > 0) {
    extraTraits.push(`자미두수 부처궁(${spousePalace.palaceGanZhi})의 ${spousePalace.stars.slice(0, 2).join("·")} 성요가 인연의 분위기를 보강합니다.`);
  }

  return {
    headline: base.headline,
    traits: extraTraits.slice(0, 4),
    vibeSummary: base.vibe,
  };
}

export function calculateDestinyAnalysis(
  subject: DestinySubjectInput,
  flow: SajuFlowResult | null,
  nowDate: Date = new Date(),
): DestinyAnalysisResult {
  const { info, saju, ziwei, astrology } = subject;

  const dayStem = saju?.pillars.day.status === "computed" ? normStem(saju.pillars.day.value.stem) : null;
  const dayBranch = saju?.pillars.day.status === "computed" ? normBranch(saju.pillars.day.value.branch) : null;
  const yearBranch = saju?.pillars.year.status === "computed" ? normBranch(saju.pillars.year.value.branch) : null;

  const dayEl = dayStem ? STEM_ELEMENT[dayStem] : null;
  const spouseEl: FiveElement | null = dayEl
    ? info.gender === "male"
      ? ELEMENT_CONTROLS[dayEl]
      : ELEMENT_CONTROLLED_BY[dayEl]
    : null;
  const spouseStarLabel = info.gender === "male" ? "재성(정재·편재)" : "관성(정관·편관)";
  const spouseStarElementKo = spouseEl ? EL_KO[spouseEl] : "균형 오행";

  const ug = saju?.usefulGod.status === "computed" ? saju.usefulGod.value.result : null;
  const yong = ug && ug.yong.status === "computed" ? ug.yong.value : null;
  const hee = ug && ug.hee.status === "computed" ? ug.hee.value : [];

  const fromDay = getPeachAndTravel(dayBranch);
  const fromYear = getPeachAndTravel(yearBranch);
  const peachBranches = new Set<HanjaBranch>(
    [fromDay.peach, fromYear.peach].filter((v): v is HanjaBranch => Boolean(v)),
  );
  const travelBranches = new Set<HanjaBranch>(
    [fromDay.travel, fromYear.travel].filter((v): v is HanjaBranch => Boolean(v)),
  );

  // 원국 내 배우자성 위치 및 도화·역마 보유 여부 파악
  const spouseSlots = new Set<PillarSlot>();
  const chartBranches: HanjaBranch[] = [];
  if (saju) {
    const entries: { slot: PillarSlot; p: SajuChart["pillars"]["year"] }[] = [
      { slot: "year", p: saju.pillars.year },
      { slot: "month", p: saju.pillars.month },
      { slot: "day", p: saju.pillars.day },
      { slot: "hour", p: saju.pillars.hour },
    ];
    for (const { slot, p } of entries) {
      if (p.status === "computed") {
        const s = normStem(p.value.stem);
        const b = normBranch(p.value.branch);
        if (b) chartBranches.push(b);
        if (spouseEl && ((s && STEM_ELEMENT[s] === spouseEl) || (b && BRANCH_ELEMENT[b] === spouseEl))) {
          spouseSlots.add(slot);
        }
      }
    }
  }

  const hasNatalPeach = chartBranches.some((b) => peachBranches.has(b));
  const hasNatalTravel = chartBranches.some((b) => travelBranches.has(b));
  const ziweiIncluded = Boolean(ziwei && !info.timeUnknown);

  // 1. 향후 12개월 월운 인연 유입 스캔
  const startYear = nowDate.getFullYear();
  const startMonth = nowDate.getMonth() + 1;
  const monthlyWindows: DestinyTimeWindow[] = [];

  for (let offset = 1; offset <= 12; offset++) {
    const totalMonth = startMonth - 1 + offset;
    const y = startYear + Math.floor(totalMonth / 12);
    const m = (totalMonth % 12) + 1;
    const gz = getMonthGanZhi(y, m);
    const mStemEl = STEM_ELEMENT[gz.stem];
    const mBranchEl = BRANCH_ELEMENT[gz.branch];

    let score = 50;
    const tags: string[] = [];
    const reasons: string[] = [];

    if (dayBranch) {
      const sixHarm = pairMatches(gz.branch, dayBranch, SIX_HARMONIES);
      const trine = isTrinePair(gz.branch, dayBranch);
      const clash = pairMatches(gz.branch, dayBranch, SIX_CLASHES);
      const punish = pairMatches(gz.branch, dayBranch, BRANCH_PUNISHMENTS);

      if (sixHarm) {
        score += 16;
        tags.push("배우자궁 육합");
        reasons.push(`배우자궁(일지 ${dayBranch})과 ${sixHarm}이 성립해 새로운 인연이 자연스럽게 자리 잡는 강한 시기입니다.`);
      } else if (trine) {
        score += 11;
        tags.push("배우자궁 삼합");
        reasons.push(`배우자궁과 ${trine}으로 연결되어 소개·모임에서 호감이 빠르게 깊어집니다.`);
      }

      if (clash) {
        score -= 7;
        tags.push("일지 변동");
        reasons.push(`일지 ${clash} 작용으로 갑작스러운 설렘이나 스치는 인연은 생길 수 있으나 신중한 검증이 필요합니다.`);
      } else if (punish) {
        score -= 5;
        reasons.push(`일지 ${punish} 구간으로 조급한 결정이나 기준 타협은 피하는 것이 안전합니다.`);
      }
    }

    if (dayStem) {
      const sHarm = pairMatches(gz.stem, dayStem, STEM_HARMONIES);
      if (sHarm) {
        score += 11;
        tags.push("일간 천간합");
        reasons.push(`일간과 ${sHarm}이 작용해 상대방과 첫눈에 통하는 강한 끌림과 연락 운이 열립니다.`);
      }
    }

    if (spouseEl && (mStemEl === spouseEl || mBranchEl === spouseEl)) {
      const both = mStemEl === spouseEl && mBranchEl === spouseEl;
      score += both ? 16 : 11;
      tags.push("배우자성 유입");
      reasons.push(
        `${spouseStarLabel} 오행(${EL_KO[spouseEl]})이 ${both ? "천간·지지에 함께" : "월운으로"} 들어와 이성 접점 자체가 크게 늘어납니다.`,
      );
    }

    if (peachBranches.has(gz.branch)) {
      score += 12;
      tags.push("도화운 상승");
      reasons.push(`도화(${gz.branch}) 기운이 열리는 달로, 본인의 매력도와 주변 이성의 호감 시선이 눈에 띄게 높아집니다.`);
    }

    if (travelBranches.has(gz.branch)) {
      score += 5;
      tags.push("외부 이동·확장");
      reasons.push(`역마(${gz.branch}) 흐름이 더해져 여행·출장·새로운 모임 등 평소 동선 밖에서 인연이 닿기 좋습니다.`);
    }

    if (yong && (mStemEl === yong || mBranchEl === yong)) {
      score += 6;
      reasons.push(`용신(${EL_KO[yong]})이 유입되어 심리적 여유가 살아나고 좋은 상대를 고르는 안목이 높아집니다.`);
    } else if (hee.includes(mStemEl) || hee.includes(mBranchEl)) {
      score += 3;
    }

    const clamped = Math.max(25, Math.min(98, score));
    const tone: DestinyTimeWindow["tone"] =
      clamped >= 76 ? "golden" : clamped >= 63 ? "favorable" : clamped <= 46 ? "caution" : "neutral";

    monthlyWindows.push({
      year: y,
      month: m,
      label: `${y}년 ${m}월`,
      monthPillar: `${gz.label}월`,
      score: clamped,
      tone,
      tags: [...new Set(tags)].slice(0, 3),
      reasons:
        reasons.length > 0
          ? [...new Set(reasons)].slice(0, 3)
          : ["급격한 외부 자극보다 일상 정리와 매력 관리에 집중하며 다음 상승기를 준비하는 구간입니다."],
    });
  }

  const topGoldenWindows = [...monthlyWindows].sort((a, b) => b.score - a.score).slice(0, 3);
  const cautionWindows = [...monthlyWindows]
    .filter((w) => w.tone === "caution")
    .sort((a, b) => a.score - b.score)
    .slice(0, 2);

  // 2. 향후 3년 연도별 인연 흐름
  const yearlyOutlook: DestinyYearOutlook[] = [];
  for (let dy = 0; dy < 3; dy++) {
    const y = startYear + dy;
    const yGz = getYearGanZhi(y);
    const yStemEl = STEM_ELEMENT[yGz.stem];
    const yBranchEl = BRANCH_ELEMENT[yGz.branch];

    let yScore = 54;
    const notes: string[] = [];

    if (dayBranch) {
      const harm = pairMatches(yGz.branch, dayBranch, SIX_HARMONIES);
      const trine = isTrinePair(yGz.branch, dayBranch);
      const clash = pairMatches(yGz.branch, dayBranch, SIX_CLASHES);
      if (harm) {
        yScore += 15;
        notes.push(`배우자궁 ${harm} (결혼·연애 성사 기운 강함)`);
      } else if (trine) {
        yScore += 10;
        notes.push(`배우자궁 ${trine}`);
      }
      if (clash) {
        yScore -= 6;
        notes.push(`일지 ${clash} (환경 변화 속 스치는 인연 주의)`);
      }
    }
    if (spouseEl && (yStemEl === spouseEl || yBranchEl === spouseEl)) {
      yScore += 12;
      notes.push(`${spouseStarLabel}(${EL_KO[spouseEl]}) 연운 유입`);
    }
    if (peachBranches.has(yGz.branch)) {
      yScore += 9;
      notes.push(`도화(${yGz.branch}) 매력 상승 해`);
    }
    if (yong && (yStemEl === yong || yBranchEl === yong)) {
      yScore += 6;
      notes.push(`용신(${EL_KO[yong]}) 지원`);
    }

    const clampedY = Math.max(30, Math.min(96, yScore));
    const tone: DestinyYearOutlook["tone"] = clampedY >= 70 ? "rise" : clampedY <= 48 ? "caution" : "steady";
    yearlyOutlook.push({
      year: y,
      yearPillar: `${yGz.label}년`,
      tone,
      score: clampedY,
      summary:
        notes.length > 0
          ? `${notes.join(", ")} 흐름이 들어와 연애 기회가 열리는 해입니다.`
          : "큰 변동보다는 본인이 활동 반경을 넓힌 만큼 차분하게 인연이 쌓이는 안정적인 해입니다.",
    });
  }

  // 3. 어디서 만날 확률이 높은지 (6대 만남 경로 점수 산출 후 TOP 4 선별)
  interface ChannelAccumulator {
    id: string;
    title: string;
    score: number;
    places: string[];
    reasons: string[];
    actionTip: string;
  }

  const channels: Record<string, ChannelAccumulator> = {
    work_network: {
      id: "work_network",
      title: "직장 · 업계 · 전문 네트워킹",
      score: 52,
      places: ["직장 및 협업 프로젝트", "업계 세미나·컨퍼런스", "직무 스터디·비즈니스 모임"],
      reasons: [],
      actionTip: "업무 외적인 커피 타임이나 타 부서·외부 협업 자리에 한 번 더 참석하면 일에서 자연스럽게 호감으로 이어집니다.",
    },
    friend_intro: {
      id: "friend_intro",
      title: "지인 소개 · 친한 친구 모임 · 1:1 소개팅",
      score: 54,
      places: ["절친·선후배의 1:1 소개팅", "오랜 지인·동창 소모임", "지인 결혼식·집들이 자리"],
      reasons: [],
      actionTip: "주변 신뢰하는 지인 2~3명에게 구체적인 이상형 조건을 미리 말해 두면 검증된 인연이 빠르게 연결됩니다.",
    },
    hobby_study: {
      id: "hobby_study",
      title: "취미 동호회 · 운동 · 배움 클래스",
      score: 52,
      places: ["러닝·테니스·클라이밍 등 운동 모임", "독서·외국어·재테크 스터디", "요리·와인·원데이 클래스"],
      reasons: [],
      actionTip: "일회성 모임보다 4주 이상 정기적으로 얼굴을 익히는 클래스에 참여할 때 호감이 자연스럽게 쌓입니다.",
    },
    social_culture: {
      id: "social_culture",
      title: "라운지 · 문화예술 · 감성 취향 공간",
      score: 50,
      places: ["분위기 좋은 바·다이닝 라운지", "전시회·공연·페스티벌", "단골 카페·취향 기반 소셜 파티"],
      reasons: [],
      actionTip: "본인의 취향이 가장 편안하게 드러나는 단골 공간이나 문화 행사에서 자연스러운 대화를 여는 것이 매력 어필에 유리합니다.",
    },
    travel_new: {
      id: "travel_new",
      title: "여행 · 출장 · 낯선 환경의 새로운 동선",
      score: 48,
      places: ["국내외 여행·워케이션·게스트하우스", "타 지역 출장·외부 행사", "이사·이직 등 생활 반경이 바뀐 공간"],
      reasons: [],
      actionTip: "집-직장 고정 루틴에서 벗어나 주말 근교 여행이나 새로운 동네·모임으로 반경을 넓힐 때 뜻밖의 인연이 들어옵니다.",
    },
    online_community: {
      id: "online_community",
      title: "SNS · 관심사 커뮤니티 · 온라인 접점",
      score: 49,
      places: ["공통 관심사 온라인 커뮤니티·오픈채팅", "인스타그램·스레드 등 SNS 소통", "취향 매칭 기반 소규모 오프라인 모임"],
      reasons: [],
      actionTip: "자신의 취미·일상 취향이 드러나는 프로필을 깔끔하게 정돈해 두고, 공감 가는 댓글·소통에서 오프라인 만남으로 자연스럽게 넘어가세요.",
    },
  };

  // (a) 사주 배우자성 궁성(년·월·일·시주) 반영
  if (spouseSlots.has("year")) {
    channels.friend_intro.score += 14;
    channels.friend_intro.reasons.push(`년주에 ${spouseStarLabel}이 자리해 지인·동창·선배 소개 경로가 강합니다.`);
  }
  if (spouseSlots.has("month")) {
    channels.work_network.score += 16;
    channels.work_network.reasons.push(`사회궁인 월주에 ${spouseStarLabel}이 자리해 직장·업계·실무 접점에서 인연 확률이 높습니다.`);
  }
  if (spouseSlots.has("day")) {
    channels.social_culture.score += 11;
    channels.friend_intro.score += 9;
    channels.social_culture.reasons.push(`일지(배우자궁)에 배우자 기운이 직접 자리해 가까운 일상·단골 공간에서 친밀감이 빠르게 형성됩니다.`);
  }
  if (spouseSlots.has("hour")) {
    channels.hobby_study.score += 13;
    channels.online_community.score += 11;
    channels.hobby_study.reasons.push(`시주에 ${spouseStarLabel}이 배치되어 퇴근 후 취미·클래스·자유로운 소모임에서 만날 확률이 높습니다.`);
  }
  if (spouseSlots.size === 0) {
    channels.friend_intro.score += 12;
    channels.online_community.score += 10;
    channels.friend_intro.reasons.push("원국에 배우자성이 숨어 있어 자연 만남만 기다리기보다 소개팅·외부 접점을 의도적으로 열 때 성사율이 높습니다.");
  }

  // (b) 배우자성 오행 성격 반영
  if (spouseEl === "wood") {
    channels.hobby_study.score += 12;
    channels.hobby_study.reasons.push("배우자성 목(木) 기운은 배움·독서·기획·야외 활동 공간과 궁합이 좋습니다.");
  } else if (spouseEl === "fire") {
    channels.social_culture.score += 13;
    channels.online_community.score += 8;
    channels.social_culture.reasons.push("배우자성 화(火) 기운은 문화예술·트렌디한 모임·화려하고 활기찬 사교 자리에서 강하게 작동합니다.");
  } else if (spouseEl === "earth") {
    channels.friend_intro.score += 11;
    channels.work_network.score += 10;
    channels.friend_intro.reasons.push("배우자성 토(土) 기운은 검증된 지인 소개나 안정적인 생활·직장 기반에서 인연이 잘 맺어집니다.");
  } else if (spouseEl === "metal") {
    channels.work_network.score += 13;
    channels.hobby_study.score += 8;
    channels.work_network.reasons.push("배우자성 금(金) 기운은 전문직 네트워크, 깔끔한 비즈니스 미팅, 규칙적인 운동 모임과 맞닿아 있습니다.");
  } else if (spouseEl === "water") {
    channels.social_culture.score += 11;
    channels.travel_new.score += 11;
    channels.online_community.score += 9;
    channels.social_culture.reasons.push("배우자성 수(水) 기운은 저녁 라운지·음악/감성 취향 공간·여행·유연한 온라인 소통에서 인연이 열립니다.");
  }

  // (c) 도화·역마 반영
  if (hasNatalPeach) {
    channels.social_culture.score += 10;
    channels.social_culture.reasons.push("원국에 도화 기운이 있어 사람이 모이는 감성 공간·사교 자리에서 자연스럽게 시선을 끕니다.");
  }
  if (hasNatalTravel) {
    channels.travel_new.score += 14;
    channels.travel_new.reasons.push("원국에 역마 기운이 작동해 여행·출장·새로운 동선으로 이동할수록 좋은 인연을 만날 확률이 올라갑니다.");
  }

  // (d) 서양 점성술 금성 하우스 및 지배 원소 반영
  if (astrology) {
    const venus = astrology.placements.find((p) => p.id === "venus");
    const venusHouse = parseHouseNumber(venus?.house);
    if (venusHouse === 10 || venusHouse === 6 || venusHouse === 1) {
      channels.work_network.score += 10;
      channels.work_network.reasons.push(`점성술 금성이 ${venusHouse}하우스에 배치되어 커리어·일상 업무 동선에서 매력이 돋보입니다.`);
    } else if (venusHouse === 11 || venusHouse === 7 || venusHouse === 4) {
      channels.friend_intro.score += 10;
      channels.friend_intro.reasons.push(`점성술 금성이 ${venusHouse}하우스에 위치해 지인 네트워크와 1:1 소개 흐름이 유리합니다.`);
    } else if (venusHouse === 5 || venusHouse === 12) {
      channels.social_culture.score += 10;
      channels.social_culture.reasons.push(`점성술 금성이 ${venusHouse}하우스에 자리해 취향·문화·감성 공간에서 로맨틱한 끌림이 강해집니다.`);
    } else if (venusHouse === 9) {
      channels.travel_new.score += 12;
      channels.travel_new.reasons.push("점성술 금성이 9하우스에 위치해 여행·학업·낯선 환경에서 인연이 닿을 가능성이 큽니다.");
    } else if (venusHouse === 3) {
      channels.online_community.score += 10;
      channels.hobby_study.score += 8;
      channels.online_community.reasons.push("점성술 금성이 3하우스에 자리해 스터디·커뮤니티·활발한 온라인 대화를 통해 호감이 싹트기 쉽습니다.");
    }

    const domEl = String(astrology.dominantElement);
    if (domEl === "air") {
      channels.online_community.score += 7;
      channels.hobby_study.score += 6;
    } else if (domEl === "fire") {
      channels.social_culture.score += 7;
      channels.travel_new.score += 5;
    } else if (domEl === "earth") {
      channels.work_network.score += 7;
      channels.friend_intro.score += 6;
    } else if (domEl === "water") {
      channels.social_culture.score += 6;
      channels.friend_intro.score += 6;
    }
  }

  // (e) 자미두수 천이궁·교우궁 성요 반영 (출생시간 확정 시)
  if (ziweiIncluded && ziwei) {
    const travelPalace = ziwei.palaces.find((p) => p.name === "천이궁");
    const travelStars = travelPalace?.stars ?? [];
    if (travelStars.some((s) => ["천마", "탐랑", "파군", "태양", "천기"].some((k) => s.includes(k)))) {
      channels.travel_new.score += 9;
      channels.travel_new.reasons.push(`자미두수 천이궁(${travelPalace?.palaceGanZhi ?? ""})의 활동 성요로 외부 이동·모임 인연이 강합니다.`);
    }
    if (travelStars.some((s) => ["탐랑", "염정", "천동", "문창", "문곡"].some((k) => s.includes(k)))) {
      channels.social_culture.score += 7;
    }
  }

  const meetingChannels: MeetingChannel[] = Object.values(channels)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((ch) => ({
      id: ch.id,
      title: ch.title,
      probability: Math.max(45, Math.min(94, Math.round(ch.score))),
      places: ch.places,
      basis:
        ch.reasons.length > 0
          ? ch.reasons.slice(0, 2).join(" ")
          : "명식의 오행 균형과 활동 성향을 종합했을 때 자연스럽게 접점이 만들어지기 좋은 경로입니다.",
      actionTip: ch.actionTip,
    }));

  // 4. 종합 인연 진입 지수 산출
  const avgTop3 =
    topGoldenWindows.reduce((acc, w) => acc + w.score, 0) / Math.max(1, topGoldenWindows.length);
  const favorableMonths = monthlyWindows.filter((w) => w.tone === "golden" || w.tone === "favorable").length;
  const entryScore = Math.max(
    35,
    Math.min(96, Math.round(avgTop3 * 0.72 + Math.min(18, favorableMonths * 2.8) + (yearlyOutlook[0]?.score ?? 55) * 0.14)),
  );
  const grade = classifyDestinyGrade(entryScore);

  const partnerProfile = buildPartnerProfile(spouseEl, astrology, ziweiIncluded ? ziwei : null, info.gender);

  const highlights: string[] = [];
  if (topGoldenWindows[0]) {
    highlights.push(
      `향후 12개월 중 인연 진입 확률이 가장 높은 최우선 골든타임은 ${topGoldenWindows[0].label}(${topGoldenWindows[0].monthPillar}, ${topGoldenWindows[0].score}점)입니다.`,
    );
  }
  if (meetingChannels[0]) {
    highlights.push(
      `가장 확률이 높은 만남 경로는 '${meetingChannels[0].title}'(${meetingChannels[0].probability}%)입니다.`,
    );
  }
  if (favorableMonths >= 4) {
    highlights.push(`향후 1년간 인연 상승 구간이 총 ${favorableMonths}개월 열려 있어 만남 기회가 꾸준히 들어오는 흐름입니다.`);
  }
  if (flow && flow.toneCounts.rise >= 4) {
    highlights.push(`장기 10년 흐름에서도 상승기가 ${flow.toneCounts.rise}년 배치되어 연애·결혼 기반을 다지기 유리합니다.`);
  }

  const cautions: string[] = [];
  if (cautionWindows[0]) {
    cautions.push(
      `${cautionWindows.map((w) => w.label).join(", ")} 구간은 일지 충·형 파동이 스치므로 첫인상만 보고 성급하게 마음을 열기보다 천천히 상대를 검증하세요.`,
    );
  }
  if (spouseSlots.size === 0) {
    cautions.push("원국상 집-직장 반복 동선만 유지하면 인연이 스쳐 지나가기 쉬우므로, 상승 월운에는 의식적으로 새로운 모임·소개를 잡아야 합니다.");
  } else {
    cautions.push("조건이나 첫인상 기준을 지나치게 좁게 잡기보다, 두세 번 대화를 나눠보며 생활 호흡을 확인하는 여유가 좋은 인연을 놓치지 않게 합니다.");
  }

  const summary = [
    `${info.name}님의 향후 1년 솔로 인연 진입 지수는 ${entryScore}점(${grade})입니다.`,
    topGoldenWindows[0]
      ? `새로운 인연이 들어올 확률이 가장 높은 시기는 ${topGoldenWindows[0].label}(${topGoldenWindows[0].monthPillar})이며, ${
          topGoldenWindows[1] ? `${topGoldenWindows[1].label}과 ` : ""
        }${topGoldenWindows[2] ? `${topGoldenWindows[2].label}` : "상승 월운"}에도 좋은 접점이 열립니다.`
      : null,
    meetingChannels[0] && meetingChannels[1]
      ? `장소·경로 면에서는 '${meetingChannels[0].title}'(${meetingChannels[0].probability}%)과 '${meetingChannels[1].title}'(${meetingChannels[1].probability}%)에서 만날 확률이 가장 높게 나타납니다.`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    entryScore,
    grade,
    spouseStarLabel,
    spouseStarElementKo,
    peachBlossomBranch: fromDay.peach ?? fromYear.peach,
    travelStarBranch: fromDay.travel ?? fromYear.travel,
    ziweiIncluded,
    topGoldenWindows,
    cautionWindows,
    monthlyWindows,
    yearlyOutlook,
    meetingChannels,
    partnerProfile,
    highlights: highlights.slice(0, 4),
    cautions: cautions.slice(0, 3),
    summary,
  };
}
