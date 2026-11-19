import { sampleReport, sampleSubjects } from "@/data/sample-report";
import type { AnalysisRequest, FortuneReport } from "@/lib/domain/types";

/**
 * Integration seam for real analysis. A future implementation can:
 *  1. call a saju / ziwei / ephemeris calculation engine (server function),
 *  2. send the structured chart to an LLM for interpretation,
 *  3. persist the report in the database.
 * The UI only depends on this interface, so swapping `analysisEngine` is the only change needed.
 */
export interface AnalysisEngine {
  analyze(request: AnalysisRequest): Promise<FortuneReport>;
}

/** Prototype engine: returns sample content personalised with the submitted names. */
export const mockAnalysisEngine: AnalysisEngine = {
  async analyze(request) {
    await new Promise((r) => setTimeout(r, 1400));
    const subjects: FortuneReport["subjects"] =
      request.kind === "couple" ? request.subjects : [request.subjects[0], sampleSubjects[1]];
    return {
      ...sampleReport,
      id: `local-${Date.now()}`,
      kind: request.kind,
      createdAt: new Date().toISOString().slice(0, 10),
      subjects,
    };
  },
};

export const analysisEngine: AnalysisEngine = mockAnalysisEngine;
