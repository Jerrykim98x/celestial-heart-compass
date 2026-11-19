import type { AnalysisRequest } from "@/lib/domain/types";

/**
 * Hands the submitted birth info from the input pages to the report page.
 * Session-scoped for the prototype; replace with a saved report id once a database exists.
 */
const KEY = "unmyeong-seogo:pending-request";

export function savePendingRequest(request: AnalysisRequest) {
  sessionStorage.setItem(KEY, JSON.stringify(request));
}

export function loadPendingRequest(): AnalysisRequest | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AnalysisRequest) : null;
  } catch {
    return null;
  }
}
