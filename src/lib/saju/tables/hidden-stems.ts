import type { Branch, HiddenStemEntry } from "../types";

/**
 * Versioned 지장간 tables. Composition and day counts (월률분야) differ between schools, so every
 * table has an id that the policy references and that is recorded in each chart.
 */
export interface HiddenStemTable {
  id: string;
  label: string;
  source: string;
  status: "pending" | "ready";
  entries: Partial<Record<Branch, HiddenStemEntry[]>>;
}

const e = (stem: HiddenStemEntry["stem"], role: HiddenStemEntry["role"], days: number): HiddenStemEntry => ({ stem, role, days });

export const HIDDEN_STEM_TABLES: Record<string, HiddenStemTable> = {
  "kr-common-v1": {
    id: "kr-common-v1",
    label: "국내 통용 월률분야",
    source: "연해자평 계열 월률분야 (국내 명리 입문서 통용표)",
    status: "ready",
    entries: {
      子: [e("壬", "여기", 10), e("癸", "정기", 20)],
      丑: [e("癸", "여기", 9), e("辛", "중기", 3), e("己", "정기", 18)],
      寅: [e("戊", "여기", 7), e("丙", "중기", 7), e("甲", "정기", 16)],
      卯: [e("甲", "여기", 10), e("乙", "정기", 20)],
      辰: [e("乙", "여기", 9), e("癸", "중기", 3), e("戊", "정기", 18)],
      巳: [e("戊", "여기", 7), e("庚", "중기", 7), e("丙", "정기", 16)],
      午: [e("丙", "여기", 10), e("己", "중기", 9), e("丁", "정기", 11)],
      未: [e("丁", "여기", 9), e("乙", "중기", 3), e("己", "정기", 18)],
      申: [e("戊", "여기", 7), e("壬", "중기", 7), e("庚", "정기", 16)],
      酉: [e("庚", "여기", 10), e("辛", "정기", 20)],
      戌: [e("辛", "여기", 9), e("丁", "중기", 3), e("戊", "정기", 18)],
      亥: [e("戊", "여기", 7), e("甲", "중기", 7), e("壬", "정기", 16)],
    },
  },
};
