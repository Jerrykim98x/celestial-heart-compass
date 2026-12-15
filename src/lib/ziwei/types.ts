import type { ZiweiPalace } from "@/lib/domain/types";

export type ZiweiStem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";
export type ZiweiBranch = "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥" | "子" | "丑";
export type HourBranch = "子" | "丑" | "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥";

export type PalaceName =
  | "명궁"
  | "형제궁"
  | "부처궁"
  | "자녀궁"
  | "재백궁"
  | "질액궁"
  | "천이궁"
  | "노복궁"
  | "관록궁"
  | "전택궁"
  | "복덕궁"
  | "부모궁";

export type StarBrightness = "廟" | "旺" | "得" | "利" | "平" | "不" | "陷";
export type FourTransformType = "化祿" | "化權" | "化科" | "化忌";

export interface PlacedStar {
  name: string;
  category: "주성" | "길성" | "살성" | "보조";
  brightness?: StarBrightness;
  transform?: FourTransformType;
  displayLabel: string;
}

export interface ZiweiPalaceDetail extends ZiweiPalace {
  name: PalaceName;
  branch: ZiweiBranch;
  stem: ZiweiStem;
  palaceGanZhi: string;
  isMingGong: boolean;
  isShenGong: boolean;
  daeHanRange: string;
  placedStars: PlacedStar[];
}

export interface FourTransformEntry {
  type: FourTransformType;
  star: string;
  palace: PalaceName;
  branch: ZiweiBranch;
  meaning: string;
}

export interface SanFangPalaceSummary {
  role: "본궁(명궁)" | "삼합(재백궁)" | "삼합(관록궁)" | "대궁(천이궁)";
  palace: PalaceName;
  branch: ZiweiBranch;
  palaceGanZhi: string;
  majorStars: string[];
  auxStars: string[];
  transforms: string[];
}

export interface ZiweiAnalysisResult {
  lunarDateLabel: string;
  lunarYearGanZhi: string;
  hourBranch: HourBranch;
  effectiveTimeLabel: string;
  mingGongBranch: ZiweiBranch;
  shenGongBranch: ZiweiBranch;
  shenGongPalaceName: PalaceName;
  bureauName: string;
  bureauNumber: 2 | 3 | 4 | 5 | 6;
  mingZhu: string;
  shenZhu: string;
  palaces: ZiweiPalaceDetail[];
  fourTransforms: FourTransformEntry[];
  sanFangSiZheng: SanFangPalaceSummary[];
  coreSummary: string;
  keyInsights: string[];
  basis: string[];
}
