import { findLocation } from "@/lib/saju";

import type { BirthInfo } from "./types";

export const placeName = (id: string) => findLocation(id)?.nameKo ?? "지역 미상";

export function formatBirthLine(info: BirthInfo): string {
  const [y, m, d] = info.birthDate.split("-");
  const cal = info.calendar === "solar" ? "양력" : info.isLeapMonth ? "음력 윤달" : "음력";
  const time = info.timeUnknown || !info.birthTime ? "시간 모름" : info.birthTime;
  return `${y}.${m}.${d} (${cal}) · ${time} · ${placeName(info.birthPlaceId)}`;
}

export const genderLabel = (g: BirthInfo["gender"]) => (g === "female" ? "여성" : "남성");
