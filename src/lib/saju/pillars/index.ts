import { notImplemented, unavailable } from "../computed";
import type { SajuPolicy } from "../policy";
import type { Computed, NormalizedBirth, Pillar, PillarKey } from "../types";

/**
 * Four pillars. Real calculation is the next milestone:
 * - year: 입춘 instant (315°) — not the lunar new year
 * - month: 節 instants (every 30° from 315°), month stem from the year stem (오호둔)
 * - day: Julian day number on the policy clock, with the policy's 子時 boundary
 * - hour: 12 two-hour branches on the policy clock, stem from the day stem (오서둔)
 *
 * Rules that already hold regardless of implementation are enforced here:
 * unknown time never yields an hour pillar, and an undeterminable 節 boundary is reported.
 */
export function calculatePillars(
  normalized: Computed<NormalizedBirth>,
  policy: SajuPolicy,
): Record<PillarKey, Computed<Pillar>> {
  if (normalized.status !== "computed") {
    const reason = normalized.status === "unavailable" ? normalized.reason : "INVALID_INPUT";
    const blocked = unavailable<Pillar>(reason, "출생 시각을 확정할 수 없어 계산하지 않습니다.");
    return { year: blocked, month: blocked, day: blocked, hour: blocked };
  }
  const n = normalized.value;

  const termAmbiguous = !n.timeKnown && n.jeolOnBirthDate.length > 0;
  const ambiguous = (key: string) =>
    policy.termBoundary.whenTimeUnknown === "unavailable"
      ? unavailable<Pillar>(
          "AMBIGUOUS_TERM_BOUNDARY",
          `${n.jeolOnBirthDate.map((t) => t.name).join("·")} 절입일이라 출생시간 없이는 ${key}를 확정할 수 없습니다.`,
        )
      : notImplemented<Pillar>(`${key} 복수 후보`);

  const isIpchun = n.jeolOnBirthDate.some((t) => t.name === "입춘");

  return {
    year: termAmbiguous && isIpchun ? ambiguous("연주") : notImplemented("연주"),
    month: termAmbiguous ? ambiguous("월주") : notImplemented("월주"),
    day: notImplemented("일주"),
    hour: n.timeKnown ? notImplemented("시주") : unavailable("TIME_UNKNOWN", "출생시간 미상 — 시주를 산출하지 않습니다."),
  };
}
