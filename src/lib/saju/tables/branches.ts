import type { Branch, FiveElement, YinYang } from "../types";

/**
 * 지지 12.
 * - `yinYangBody` (체): by order, 子 yang … 亥 yin.
 * - `yinYangUse` (용): the convention used for 십성 — 子·午 yin, 巳·亥 yang; others equal to 체.
 */
export const BRANCHES: readonly {
  char: Branch;
  ko: string;
  element: FiveElement;
  yinYangBody: YinYang;
  yinYangUse: YinYang;
}[] = [
  { char: "子", ko: "자", element: "water", yinYangBody: "yang", yinYangUse: "yin" },
  { char: "丑", ko: "축", element: "earth", yinYangBody: "yin", yinYangUse: "yin" },
  { char: "寅", ko: "인", element: "wood", yinYangBody: "yang", yinYangUse: "yang" },
  { char: "卯", ko: "묘", element: "wood", yinYangBody: "yin", yinYangUse: "yin" },
  { char: "辰", ko: "진", element: "earth", yinYangBody: "yang", yinYangUse: "yang" },
  { char: "巳", ko: "사", element: "fire", yinYangBody: "yin", yinYangUse: "yang" },
  { char: "午", ko: "오", element: "fire", yinYangBody: "yang", yinYangUse: "yin" },
  { char: "未", ko: "미", element: "earth", yinYangBody: "yin", yinYangUse: "yin" },
  { char: "申", ko: "신", element: "metal", yinYangBody: "yang", yinYangUse: "yang" },
  { char: "酉", ko: "유", element: "metal", yinYangBody: "yin", yinYangUse: "yin" },
  { char: "戌", ko: "술", element: "earth", yinYangBody: "yang", yinYangUse: "yang" },
  { char: "亥", ko: "해", element: "water", yinYangBody: "yin", yinYangUse: "yang" },
];
