/**
 * 24절기 by apparent solar ecliptic longitude. `isJeol` marks the 12 節 that open a saju month.
 * `approx` is only a search start hint (month/day the term usually falls on), never a result.
 */
export const SOLAR_TERMS = [
  { name: "소한", hanja: "小寒", longitude: 285, isJeol: true, monthBranch: "丑", approx: [1, 5] },
  { name: "대한", hanja: "大寒", longitude: 300, isJeol: false, monthBranch: null, approx: [1, 20] },
  { name: "입춘", hanja: "立春", longitude: 315, isJeol: true, monthBranch: "寅", approx: [2, 4] },
  { name: "우수", hanja: "雨水", longitude: 330, isJeol: false, monthBranch: null, approx: [2, 19] },
  { name: "경칩", hanja: "驚蟄", longitude: 345, isJeol: true, monthBranch: "卯", approx: [3, 6] },
  { name: "춘분", hanja: "春分", longitude: 0, isJeol: false, monthBranch: null, approx: [3, 21] },
  { name: "청명", hanja: "淸明", longitude: 15, isJeol: true, monthBranch: "辰", approx: [4, 5] },
  { name: "곡우", hanja: "穀雨", longitude: 30, isJeol: false, monthBranch: null, approx: [4, 20] },
  { name: "입하", hanja: "立夏", longitude: 45, isJeol: true, monthBranch: "巳", approx: [5, 6] },
  { name: "소만", hanja: "小滿", longitude: 60, isJeol: false, monthBranch: null, approx: [5, 21] },
  { name: "망종", hanja: "芒種", longitude: 75, isJeol: true, monthBranch: "午", approx: [6, 6] },
  { name: "하지", hanja: "夏至", longitude: 90, isJeol: false, monthBranch: null, approx: [6, 21] },
  { name: "소서", hanja: "小暑", longitude: 105, isJeol: true, monthBranch: "未", approx: [7, 7] },
  { name: "대서", hanja: "大暑", longitude: 120, isJeol: false, monthBranch: null, approx: [7, 23] },
  { name: "입추", hanja: "立秋", longitude: 135, isJeol: true, monthBranch: "申", approx: [8, 8] },
  { name: "처서", hanja: "處暑", longitude: 150, isJeol: false, monthBranch: null, approx: [8, 23] },
  { name: "백로", hanja: "白露", longitude: 165, isJeol: true, monthBranch: "酉", approx: [9, 8] },
  { name: "추분", hanja: "秋分", longitude: 180, isJeol: false, monthBranch: null, approx: [9, 23] },
  { name: "한로", hanja: "寒露", longitude: 195, isJeol: true, monthBranch: "戌", approx: [10, 8] },
  { name: "상강", hanja: "霜降", longitude: 210, isJeol: false, monthBranch: null, approx: [10, 23] },
  { name: "입동", hanja: "立冬", longitude: 225, isJeol: true, monthBranch: "亥", approx: [11, 7] },
  { name: "소설", hanja: "小雪", longitude: 240, isJeol: false, monthBranch: null, approx: [11, 22] },
  { name: "대설", hanja: "大雪", longitude: 255, isJeol: true, monthBranch: "子", approx: [12, 7] },
  { name: "동지", hanja: "冬至", longitude: 270, isJeol: false, monthBranch: null, approx: [12, 22] },
] as const;

export type SolarTermName = (typeof SOLAR_TERMS)[number]["name"];
