import type { Branch, HiddenStemEntry } from "../types";

/**
 * Versioned 지장간 tables. Composition and day counts (월률분야) differ between schools, so every
 * table has an id that the policy references and that is recorded in each chart.
 *
 * No table is filled in yet: the school and its source must be chosen first. An entry with
 * status "pending" makes the engine report 지장간 as NOT_IMPLEMENTED instead of guessing.
 */
export interface HiddenStemTable {
  id: string;
  label: string;
  source: string;
  status: "pending" | "ready";
  entries: Partial<Record<Branch, HiddenStemEntry[]>>;
}

export const HIDDEN_STEM_TABLES: Record<string, HiddenStemTable> = {
  "kr-common-v1": {
    id: "kr-common-v1",
    label: "국내 통용 월률분야 (출처·학파 확정 전)",
    source: "미정",
    status: "pending",
    entries: {},
  },
};
