/**
 * Calculation policy. Every rule that differs between schools or that the product chose is a
 * setting here, and the effective policy is copied into every chart's `meta` with the engine
 * version so a stored result can always be explained and reproduced.
 */

export const ENGINE_NAME = "unmyeong-saju-core";
/** Bump on any change that can alter a calculation result. */
export const ENGINE_VERSION = "0.6.0";

export interface SajuPolicy {
  policyVersion: string;
  /**
   * Clock used for the hour pillar and the day boundary.
   * - "true-solar": local apparent solar time (longitude + equation of time)
   * - "local-mean": longitude correction only
   * - "standard": the civil clock as entered
   */
  solarTime: "true-solar" | "local-mean" | "standard";
  /**
   * Day boundary around 子時 (23:00–01:00 on the chosen clock).
   * - "split-zishi": 야자시/조자시 구분 — 23:00–24:00 keeps the same day pillar
   *   (hour stem taken from the next day); the day changes at 00:00.
   * - "unified-zishi": the day pillar changes at 23:00.
   */
  dayBoundary: "split-zishi" | "unified-zishi";
  /** Lunar ↔ solar conversion standard. Korean (KASI) months can differ from Chinese tables. */
  lunarStandard: "KASI";
  /** Id of the versioned 지장간 table in tables/hidden-stems.ts. */
  hiddenStemsTable: string;
  /** Full triples only for 삼합/방합; pairwise and full 삼형, repeated 辰午酉亥 self punishment.
   * All positions, overlapping labels retained, no 合化/strength/fortune judgement.
   */
  relations: "relations-v1";
  /** Verified structural evidence only; no invented quantitative judgement rules. */
  judgement: Readonly<{
    version: "evidence-review-v1";
    strength: "month-roots-exposure-relations";
    pattern: "ziping-zhenquan";
    usefulGod: "independent-four-theories";
    johu: "qiongtong-baojian-partial";
    siryeong: "review-required";
    relationAction: "review-required";
    final: "review-required";
  }>;
  /** Birth time unknown: never invent an hour pillar. */
  timeUnknown: "omit-hour";
  termBoundary: {
    /** Warn when the birth instant is within this many minutes of a 節 (month-opening term). */
    warnWithinMinutes: number;
    /**
     * Birth time unknown and a 節 falls on the birth date, so year/month may differ by time of day:
     * - "unavailable": report the pillar as not determinable
     * - "candidates": return every possible pillar (not implemented yet)
     */
    whenTimeUnknown: "unavailable" | "candidates";
  };
}

export const DEFAULT_POLICY: Readonly<SajuPolicy> = Object.freeze({
  policyVersion: "2026-12-06",
  solarTime: "true-solar",
  dayBoundary: "split-zishi",
  lunarStandard: "KASI",
  hiddenStemsTable: "kr-common-v1",
  relations: "relations-v1",
  judgement: Object.freeze({
    version: "evidence-review-v1", strength: "month-roots-exposure-relations", pattern: "ziping-zhenquan",
    usefulGod: "independent-four-theories", johu: "qiongtong-baojian-partial",
    siryeong: "review-required", relationAction: "review-required", final: "review-required",
  }),
  timeUnknown: "omit-hour",
  termBoundary: Object.freeze({ warnWithinMinutes: 30, whenTimeUnknown: "unavailable" }),
}) as Readonly<SajuPolicy>;

export type PolicyOverrides = Partial<Omit<SajuPolicy, "termBoundary" | "judgement">> & {
  termBoundary?: Partial<SajuPolicy["termBoundary"]>;
};

export function resolvePolicy(overrides: PolicyOverrides = {}): SajuPolicy {
  return {
    ...DEFAULT_POLICY,
    ...overrides,
    termBoundary: { ...DEFAULT_POLICY.termBoundary, ...overrides.termBoundary },
  };
}
