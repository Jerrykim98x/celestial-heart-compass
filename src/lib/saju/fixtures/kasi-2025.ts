/**
 * Reference data copied from 한국천문연구원 달력자료 2025 (V1.0a, 2024-05-07):
 * https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2025
 * Values are as published (KST, minute precision). Do not edit to make tests pass.
 */

/** 24절기 2025, KST [month, day, hour, minute]. */
export const KASI_2025_SOLAR_TERMS_KST: Record<string, [number, number, number, number]> = {
  소한: [1, 5, 11, 33],
  대한: [1, 20, 5, 0],
  입춘: [2, 3, 23, 10],
  우수: [2, 18, 19, 7],
  경칩: [3, 5, 17, 7],
  춘분: [3, 20, 18, 1],
  청명: [4, 4, 21, 49],
  곡우: [4, 20, 4, 56],
  입하: [5, 5, 14, 57],
  소만: [5, 21, 3, 55],
  망종: [6, 5, 18, 57],
  하지: [6, 21, 11, 42],
  소서: [7, 7, 5, 5],
  대서: [7, 22, 22, 29],
  입추: [8, 7, 14, 52],
  처서: [8, 23, 5, 34],
  백로: [9, 7, 17, 52],
  추분: [9, 23, 3, 19],
  한로: [10, 8, 9, 41],
  상강: [10, 23, 12, 51],
  입동: [11, 7, 13, 4],
  소설: [11, 22, 10, 36],
  대설: [12, 7, 6, 5],
  동지: [12, 22, 0, 3],
};

/**
 * 음력 2025 (을사년) — first day of each lunar month → solar date, month length (대 30 / 소 29),
 * and the published 일진 of that day (kept for the future day-pillar tests).
 */
export const KASI_2025_LUNAR_MONTHS: {
  month: number;
  leap: boolean;
  days: 29 | 30;
  solar: [number, number, number];
  iljin: string;
}[] = [
  { month: 1, leap: false, days: 30, solar: [2025, 1, 29], iljin: "무술" },
  { month: 2, leap: false, days: 29, solar: [2025, 2, 28], iljin: "무진" },
  { month: 3, leap: false, days: 30, solar: [2025, 3, 29], iljin: "정유" },
  { month: 4, leap: false, days: 29, solar: [2025, 4, 28], iljin: "정묘" },
  { month: 5, leap: false, days: 29, solar: [2025, 5, 27], iljin: "병신" },
  { month: 6, leap: false, days: 30, solar: [2025, 6, 25], iljin: "을축" },
  { month: 6, leap: true, days: 29, solar: [2025, 7, 25], iljin: "을미" },
  { month: 7, leap: false, days: 30, solar: [2025, 8, 23], iljin: "갑자" },
  { month: 8, leap: false, days: 29, solar: [2025, 9, 22], iljin: "갑오" },
  { month: 9, leap: false, days: 30, solar: [2025, 10, 21], iljin: "계해" },
  { month: 10, leap: false, days: 30, solar: [2025, 11, 20], iljin: "계사" },
  { month: 11, leap: false, days: 30, solar: [2025, 12, 20], iljin: "계해" },
  { month: 12, leap: false, days: 29, solar: [2026, 1, 19], iljin: "계사" },
];

/** 세차(歲次) as printed on the KASI 달력자료 covers: 2024 갑진년, 2025 을사년. */
export const KASI_SECHA: Record<number, string> = { 2024: "갑진", 2025: "을사" };
