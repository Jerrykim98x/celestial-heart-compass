import type { BirthInfo } from "@/lib/domain/types";
import type { SajuChart } from "@/lib/saju";
import {
  BRANCHES_FROM_YIN,
  BUREAU_INFO,
  FOUR_TRANSFORMS,
  HOUR_BRANCHES,
  HUO_LING_START_IDX,
  KUI_YUE_IDX,
  LUCUN_IDX,
  MAJOR_STAR_TRAITS,
  MING_ZHU_BY_BRANCH,
  PALACE_NAMES_CCW,
  SHEN_ZHU_BY_BRANCH,
  STAR_BRIGHTNESS,
  STEMS_ORDER,
  TIANMA_IDX,
  YIN_START_STEM_IDX,
} from "./tables";
import type {
  FourTransformEntry,
  FourTransformType,
  HourBranch,
  PalaceName,
  PlacedStar,
  SanFangPalaceSummary,
  ZiweiAnalysisResult,
  ZiweiBranch,
  ZiweiPalaceDetail,
  ZiweiStem,
} from "./types";

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

interface LunarDateInfo {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
}

function solarToLunar(year: number, month: number, day: number): LunarDateInfo | null {
  try {
    const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const fmt = new Intl.DateTimeFormat("en-US-u-ca-chinese", {
      timeZone: "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    const parts = fmt.formatToParts(dt);
    const monthStr = parts.find((p) => p.type === "month")?.value ?? "";
    const dayStr = parts.find((p) => p.type === "day")?.value ?? "";
    const relYearStr = parts.find((p) => p.type === "relatedYear")?.value;

    const isLeapMonth = monthStr.endsWith("bis");
    const lunarMonth = Number.parseInt(monthStr, 10);
    const lunarDay = Number.parseInt(dayStr, 10);
    if (!lunarMonth || !lunarDay || Number.isNaN(lunarMonth) || Number.isNaN(lunarDay)) {
      return null;
    }

    const lunarYear = relYearStr
      ? Number.parseInt(relYearStr, 10)
      : month <= 2 && lunarMonth >= 10
        ? year - 1
        : year;

    return { year: lunarYear, month: lunarMonth, day: lunarDay, isLeapMonth };
  } catch {
    return null;
  }
}

function parseEffectiveClock(effectiveTime: string | null, fallbackBirthTime: string): { hour: number; minute: number; label: string } | null {
  if (effectiveTime) {
    const match = effectiveTime.match(/(\d{2}):(\d{2})/);
    if (match && match[1] && match[2]) {
      const hour = Number.parseInt(match[1], 10);
      const minute = Number.parseInt(match[2], 10);
      const datePart = effectiveTime.slice(0, 10).replaceAll("-", ".");
      return { hour, minute, label: `${datePart} ${match[1]}:${match[2]}` };
    }
  }
  const [hh, mm] = fallbackBirthTime.split(":").map(Number);
  if (hh === undefined || mm === undefined || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return { hour: hh, minute: mm, label: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}` };
}

function hourBranchFromHour(hour: number): { branch: HourBranch; index: number } {
  const idx = hour === 23 || hour === 0 ? 0 : Math.floor((hour + 1) / 2);
  const branch = HOUR_BRANCHES[idx] ?? "子";
  return { branch, index: idx };
}

function lunarYearGanZhi(lunarYear: number): { stem: ZiweiStem; branch: ZiweiBranch } {
  const stemIdx = ((lunarYear - 4) % 10 + 10) % 10;
  // 1984년 甲子 -> 子는 BRANCHES_FROM_YIN에서 인덱스 10
  const branchIdx = ((lunarYear - 4 + 10) % 12 + 12) % 12;
  return {
    stem: STEMS_ORDER[stemIdx] ?? "甲",
    branch: BRANCHES_FROM_YIN[branchIdx] ?? "子",
  };
}

function computeBureau(mingStem: ZiweiStem, mingBranchIdx: number): { name: string; num: 2 | 3 | 4 | 5 | 6 } {
  const stemIdx = STEMS_ORDER.indexOf(mingStem);
  const sVal = Math.floor(stemIdx / 2) + 1;
  // mingBranchIdx: 寅=0..丑=11 -> 子=0..亥=11 변환
  const stdBranchIdx = (mingBranchIdx + 2) % 12;
  const pairMod = stdBranchIdx % 6;
  const bVal = pairMod <= 1 ? 1 : pairMod <= 3 ? 2 : 3;
  const code = (((sVal + bVal - 1) % 5) + 1) as 1 | 2 | 3 | 4 | 5;
  return BUREAU_INFO[code];
}

function placeZiweiIndex(bureauNum: number, lunarDay: number): number {
  let x = 0;
  while ((lunarDay + x) % bureauNum !== 0) {
    x += 1;
  }
  const q = (lunarDay + x) / bureauNum;
  const base = q - 1;
  return x % 2 === 0 ? mod12(base + x) : mod12(base - x);
}

const TRANSFORM_MEANING: Record<FourTransformType, string> = {
  化祿: "풍요·기회·자연스러운 성취와 인연의 확장",
  化權: "주도권·책임·추진력과 통제력의 강화",
  化科: "명예·학문·신뢰와 귀인의 조력",
  化忌: "집착·과제·변동과 내면 성찰의 초점",
};

export function calculateZiweiChart(info: BirthInfo, saju: SajuChart | null): ZiweiAnalysisResult | null {
  if (info.timeUnknown) return null;

  const norm = saju?.normalized.status === "computed" ? saju.normalized.value : null;
  if (norm && !norm.timeKnown) return null;

  const clock = parseEffectiveClock(norm?.effectiveTime ?? null, info.birthTime);
  if (!clock) return null;

  let lunar: LunarDateInfo | null = null;
  if (info.calendar === "lunar") {
    const [y, m, d] = info.birthDate.split("-").map(Number);
    if (!y || !m || !d) return null;
    lunar = { year: y, month: m, day: d, isLeapMonth: info.isLeapMonth };
  } else if (norm) {
    lunar = solarToLunar(norm.solarDate.year, norm.solarDate.month, norm.solarDate.day);
  } else {
    const [y, m, d] = info.birthDate.split("-").map(Number);
    if (!y || !m || !d) return null;
    lunar = solarToLunar(y, m, d);
  }

  if (!lunar) return null;

  const { branch: hourBranch, index: hourIdx } = hourBranchFromHour(clock.hour);
  const { stem: yearStem, branch: yearBranch } = lunarYearGanZhi(lunar.year);

  // 윤달 처리: 15일 이하는 본월, 16일 이상은 익월 적용 (삼합파 표준)
  const effectiveMonth = lunar.isLeapMonth && lunar.day > 15 ? (lunar.month % 12) + 1 : lunar.month;

  // 1. 안명궁 · 안신궁 (寅=0 기준)
  const monthPosIdx = mod12(effectiveMonth - 1);
  const mingIdx = mod12(monthPosIdx - hourIdx);
  const shenIdx = mod12(monthPosIdx + hourIdx);

  const mingBranch = BRANCHES_FROM_YIN[mingIdx] ?? "寅";
  const shenBranch = BRANCHES_FROM_YIN[shenIdx] ?? "寅";

  // 2. 오호둔법 궁간 도출 및 오행국 산출
  const yinStemIdx = YIN_START_STEM_IDX[yearStem];
  const mingStem = STEMS_ORDER[(yinStemIdx + mingIdx) % 10] ?? "甲";
  const bureau = computeBureau(mingStem, mingIdx);

  // 3. 14주성 안성
  const ziweiIdx = placeZiweiIndex(bureau.num, lunar.day);
  const tianfuIdx = mod12(12 - ziweiIdx);

  const starPlacements: { name: string; branchIdx: number; category: PlacedStar["category"] }[] = [
    // 자미성계 (반시계)
    { name: "자미", branchIdx: ziweiIdx, category: "주성" },
    { name: "천기", branchIdx: mod12(ziweiIdx - 1), category: "주성" },
    { name: "태양", branchIdx: mod12(ziweiIdx - 3), category: "주성" },
    { name: "무곡", branchIdx: mod12(ziweiIdx - 4), category: "주성" },
    { name: "천동", branchIdx: mod12(ziweiIdx - 5), category: "주성" },
    { name: "염정", branchIdx: mod12(ziweiIdx - 8), category: "주성" },
    // 천부성계 (시계)
    { name: "천부", branchIdx: tianfuIdx, category: "주성" },
    { name: "태음", branchIdx: mod12(tianfuIdx + 1), category: "주성" },
    { name: "탐랑", branchIdx: mod12(tianfuIdx + 2), category: "주성" },
    { name: "거문", branchIdx: mod12(tianfuIdx + 3), category: "주성" },
    { name: "천상", branchIdx: mod12(tianfuIdx + 4), category: "주성" },
    { name: "천량", branchIdx: mod12(tianfuIdx + 5), category: "주성" },
    { name: "칠살", branchIdx: mod12(tianfuIdx + 6), category: "주성" },
    { name: "파군", branchIdx: mod12(tianfuIdx + 10), category: "주성" },
    // 육길성
    { name: "좌보", branchIdx: mod12(2 + (effectiveMonth - 1)), category: "길성" },
    { name: "우필", branchIdx: mod12(8 - (effectiveMonth - 1)), category: "길성" },
    { name: "문창", branchIdx: mod12(8 - hourIdx), category: "길성" },
    { name: "문곡", branchIdx: mod12(2 + hourIdx), category: "길성" },
    { name: "천괴", branchIdx: KUI_YUE_IDX[yearStem].kui, category: "길성" },
    { name: "천월", branchIdx: KUI_YUE_IDX[yearStem].yue, category: "길성" },
    // 육살성
    { name: "경양", branchIdx: mod12(LUCUN_IDX[yearStem] + 1), category: "살성" },
    { name: "타라", branchIdx: mod12(LUCUN_IDX[yearStem] - 1), category: "살성" },
    { name: "화성", branchIdx: mod12(HUO_LING_START_IDX[yearBranch].huo + hourIdx), category: "살성" },
    { name: "영성", branchIdx: mod12(HUO_LING_START_IDX[yearBranch].ling + hourIdx), category: "살성" },
    { name: "지겁", branchIdx: mod12(9 + hourIdx), category: "살성" },
    { name: "지공", branchIdx: mod12(9 - hourIdx), category: "살성" },
    // 녹존 · 천마
    { name: "녹존", branchIdx: LUCUN_IDX[yearStem], category: "보조" },
    { name: "천마", branchIdx: TIANMA_IDX[yearBranch], category: "보조" },
  ];

  // 4. 사화성 매핑
  const transformMap = FOUR_TRANSFORMS[yearStem];
  const starToTransform = new Map<string, FourTransformType>();
  for (const [tType, starName] of Object.entries(transformMap) as [FourTransformType, string][]) {
    starToTransform.set(starName, tType);
  }

  // 5. 12궁 구성 (대한: 양남음녀 순행 +1, 음남양녀 역행 -1)
  const isYangYear = STEMS_ORDER.indexOf(yearStem) % 2 === 0;
  const daeHanDir = (isYangYear && info.gender === "male") || (!isYangYear && info.gender === "female") ? 1 : -1;

  const palacesByBranchIdx = new Map<number, ZiweiPalaceDetail>();
  for (let step = 0; step < 12; step += 1) {
    const bIdx = mod12(mingIdx - step);
    const branch = BRANCHES_FROM_YIN[bIdx] ?? "寅";
    const stem = STEMS_ORDER[(yinStemIdx + bIdx) % 10] ?? "甲";
    const name: PalaceName = PALACE_NAMES_CCW[step] ?? "명궁";

    // 대한 나이 계산 (명궁에서 daeHanDir 방향 거리)
    const dist = daeHanDir === 1 ? mod12(bIdx - mingIdx) : mod12(mingIdx - bIdx);
    const startAge = bureau.num + dist * 10;
    const endAge = startAge + 9;

    const placedStars: PlacedStar[] = starPlacements
      .filter((s) => s.branchIdx === bIdx)
      .map((s) => {
        const brightness = s.category === "주성" ? STAR_BRIGHTNESS[s.name]?.[bIdx] : undefined;
        const transform = starToTransform.get(s.name);
        const displayLabel = `${s.name}${brightness ? `(${brightness})` : ""}${transform ? `[${transform}]` : ""}`;
        return {
          name: s.name,
          category: s.category,
          brightness,
          transform,
          displayLabel,
        };
      });

    palacesByBranchIdx.set(bIdx, {
      name,
      branch,
      stem,
      palaceGanZhi: `${stem}${branch}`,
      isMingGong: bIdx === mingIdx,
      isShenGong: bIdx === shenIdx,
      highlight: bIdx === mingIdx || bIdx === shenIdx,
      daeHanRange: `${startAge}–${endAge}세`,
      placedStars,
      stars: placedStars.map((s) => s.displayLabel),
    });
  }

  const palaces: ZiweiPalaceDetail[] = BRANCHES_FROM_YIN.map((_, bIdx) => palacesByBranchIdx.get(bIdx)!);
  const shenPalace = palacesByBranchIdx.get(shenIdx)!;
  const mingPalace = palacesByBranchIdx.get(mingIdx)!;

  // 6. 사화 목록 정리
  const transformOrder: FourTransformType[] = ["化祿", "化權", "化科", "化忌"];
  const fourTransforms: FourTransformEntry[] = transformOrder.map((tType) => {
    const starName = transformMap[tType];
    const foundPalace = palaces.find((p) => p.placedStars.some((s) => s.name === starName)) ?? mingPalace;
    return {
      type: tType,
      star: starName,
      palace: foundPalace.name,
      branch: foundPalace.branch,
      meaning: TRANSFORM_MEANING[tType],
    };
  });

  // 7. 삼방사정 (명궁 · 재백궁 · 관록궁 · 천이궁)
  const sanFangSpecs: { role: SanFangPalaceSummary["role"]; branchIdx: number }[] = [
    { role: "본궁(명궁)", branchIdx: mingIdx },
    { role: "삼합(재백궁)", branchIdx: mod12(mingIdx - 4) },
    { role: "삼합(관록궁)", branchIdx: mod12(mingIdx - 8) },
    { role: "대궁(천이궁)", branchIdx: mod12(mingIdx + 6) },
  ];

  const sanFangSiZheng: SanFangPalaceSummary[] = sanFangSpecs.map(({ role, branchIdx }) => {
    const p = palacesByBranchIdx.get(branchIdx)!;
    return {
      role,
      palace: p.name,
      branch: p.branch,
      palaceGanZhi: p.palaceGanZhi,
      majorStars: p.placedStars.filter((s) => s.category === "주성").map((s) => s.displayLabel),
      auxStars: p.placedStars.filter((s) => s.category !== "주성").map((s) => s.name),
      transforms: p.placedStars.filter((s) => s.transform).map((s) => `${s.name}[${s.transform}]`),
    };
  });

  const mingMajors = mingPalace.placedStars.filter((s) => s.category === "주성");
  const traitDescriptions = mingMajors.map((s) => `${s.displayLabel}: ${MAJOR_STAR_TRAITS[s.name] ?? ""}`);
  const mingZhu = MING_ZHU_BY_BRANCH[mingBranch];
  const shenZhu = SHEN_ZHU_BY_BRANCH[yearBranch];

  const lunarDateLabel = `음력 ${lunar.year}년 ${lunar.isLeapMonth ? "윤" : ""}${lunar.month}월 ${lunar.day}일 ${hourBranch}시`;
  const coreSummary =
    mingMajors.length > 0
      ? `${info.name}님의 명궁은 ${mingPalace.palaceGanZhi}궁(${bureau.name})이며, 주성 ${mingMajors.map((s) => s.displayLabel).join("·")}이 좌정해 있습니다. 신궁은 ${shenPalace.name}(${shenPalace.palaceGanZhi})에 위치합니다.`
      : `${info.name}님의 명궁은 ${mingPalace.palaceGanZhi}궁(${bureau.name})의 명무정요(命無正曜) 구조로, 대궁 천이궁(${sanFangSiZheng[3]?.palaceGanZhi})의 주성을 차성안궁(借星安宮)하여 활용합니다.`;

  const keyInsights: string[] = [
    ...traitDescriptions,
    ...(mingMajors.length === 0
      ? [`명무정요 구조: 대궁 천이궁의 ${sanFangSiZheng[3]?.majorStars.join("·") || "성요"} 기운을 받아 환경 적응력과 유연성이 뛰어납니다.`]
      : []),
    `신궁(${shenPalace.name}): 중년 이후 삶의 무게중심과 후천적 지향점이 ${shenPalace.name}(${shenPalace.palaceGanZhi}) 영역으로 모입니다.`,
    `사화 초점: ${fourTransforms[0]?.star}[化祿]는 ${fourTransforms[0]?.palace}에서 기회를 열고, ${fourTransforms[3]?.star}[化忌]는 ${fourTransforms[3]?.palace}에서 깊은 집중과 과제를 만듭니다.`,
  ];

  const basis: string[] = [
    `음력 변환 기준: ${lunarDateLabel} (음력 세간지 ${yearStem}${yearBranch}년)`,
    `적용 시각 및 시진: ${clock.label} → ${hourBranch}시`,
    `윤달 규칙: ${lunar.isLeapMonth ? `윤${lunar.month}월 ${lunar.day}일 (${lunar.day > 15 ? "하순 익월 적용" : "상·중순 본월 적용"})` : "평달 기준"}`,
    `대한 진행 방향: ${isYangYear ? "양년" : "음년"}·${info.gender === "male" ? "남명" : "여명"} → ${daeHanDir === 1 ? "시계방향 순행" : "반시계방향 역행"} (${bureau.num}세 시작)`,
  ];

  return {
    lunarDateLabel,
    lunarYearGanZhi: `${yearStem}${yearBranch}년`,
    hourBranch,
    effectiveTimeLabel: clock.label,
    mingGongBranch: mingBranch,
    shenGongBranch: shenBranch,
    shenGongPalaceName: shenPalace.name,
    bureauName: bureau.name,
    bureauNumber: bureau.num,
    mingZhu,
    shenZhu,
    palaces,
    fourTransforms,
    sanFangSiZheng,
    coreSummary,
    keyInsights,
    basis,
  };
}
