import type { Computed, UnavailableReason } from "./types";

export const computed = <T>(value: T, basis: string[] = []): Computed<T> => ({ status: "computed", value, basis });

export const unavailable = <T = never>(reason: UnavailableReason, detail?: string): Computed<T> =>
  detail === undefined ? { status: "unavailable", reason } : { status: "unavailable", reason, detail };

export const notImplemented = <T = never>(what: string): Computed<T> =>
  unavailable<T>("NOT_IMPLEMENTED", `${what}: 계산 엔진 구현 전`);
