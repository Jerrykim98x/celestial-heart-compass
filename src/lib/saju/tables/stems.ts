import type { FiveElement, Stem, YinYang } from "../types";

/** 천간 10 — order, element and yin/yang are not school-dependent. */
export const STEMS: readonly { char: Stem; ko: string; element: FiveElement; yinYang: YinYang }[] = [
  { char: "甲", ko: "갑", element: "wood", yinYang: "yang" },
  { char: "乙", ko: "을", element: "wood", yinYang: "yin" },
  { char: "丙", ko: "병", element: "fire", yinYang: "yang" },
  { char: "丁", ko: "정", element: "fire", yinYang: "yin" },
  { char: "戊", ko: "무", element: "earth", yinYang: "yang" },
  { char: "己", ko: "기", element: "earth", yinYang: "yin" },
  { char: "庚", ko: "경", element: "metal", yinYang: "yang" },
  { char: "辛", ko: "신", element: "metal", yinYang: "yin" },
  { char: "壬", ko: "임", element: "water", yinYang: "yang" },
  { char: "癸", ko: "계", element: "water", yinYang: "yin" },
];
