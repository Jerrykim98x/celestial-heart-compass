// @vitest-environment node
import { describe, expect, it } from "vitest";

import { solarTermsOfYear } from "../calendar/solar-terms";
import { KASI_2025_SOLAR_TERMS_KST } from "../fixtures/kasi-2025";

const KST_OFFSET_MS = 9 * 3_600_000;

describe("solar term instants (astronomy-engine) vs KASI 2025", () => {
  const computed = solarTermsOfYear(2025);

  it("finds all 24 terms", () => {
    expect(computed).toHaveLength(24);
  });

  it.each(Object.entries(KASI_2025_SOLAR_TERMS_KST))("%s matches KASI to the minute (±1)", (name, [m, d, h, min]) => {
    const term = computed.find((t) => t.name === name);
    expect(term).toBeDefined();
    const kasiUtcMs = Date.UTC(2025, m - 1, d, h, min) - KST_OFFSET_MS;
    const diffMinutes = Math.abs(Date.parse(term!.instantUtc) - kasiUtcMs) / 60_000;
    expect(diffMinutes).toBeLessThanOrEqual(1);
  });
});
