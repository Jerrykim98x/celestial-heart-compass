import type { BirthInfo } from "./types";

export function formatBirthLine(info: BirthInfo): string {
  const [y, m, d] = info.birthDate.split("-");
  const cal = info.calendar === "solar" ? "양력" : "음력";
  const time = info.timeUnknown || !info.birthTime ? "시간 모름" : info.birthTime;
  return `${y}.${m}.${d} (${cal}) · ${time} · ${info.birthCity}`;
}

export const genderLabel = (g: BirthInfo["gender"]) => (g === "female" ? "여성" : "남성");
