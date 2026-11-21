import { z } from "zod";

import { findLocation, lunarToSolar } from "@/lib/saju";

import type { BirthInfo } from "./types";

export const MIN_BIRTH_YEAR = 1900;

const parseDate = (value: string) => {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  return m ? { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) } : null;
};

const isRealSolarDate = ({ year, month, day }: { year: number; month: number; day: number }) => {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

const pad = (n: number) => String(n).padStart(2, "0");

export const birthInfoSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { message: "이름 또는 닉네임을 입력해 주세요." })
      .max(20, { message: "이름은 20자 이내로 입력해 주세요." }),
    gender: z.enum(["female", "male"], { message: "성별을 선택해 주세요." }),
    birthDate: z.string(),
    calendar: z.enum(["solar", "lunar"], { message: "양력 또는 음력을 선택해 주세요." }),
    isLeapMonth: z.boolean(),
    birthTime: z.string(),
    timeUnknown: z.boolean(),
    birthPlaceId: z.string().refine((id) => findLocation(id) !== undefined, { message: "출생 지역을 선택해 주세요." }),
  })
  .superRefine((data, ctx) => {
    const issue = (path: keyof BirthInfo, message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    const parts = parseDate(data.birthDate);
    if (!parts) {
      issue("birthDate", "생년월일을 입력해 주세요.");
    } else if (parts.year < MIN_BIRTH_YEAR) {
      issue("birthDate", `${MIN_BIRTH_YEAR}년 이후 날짜를 입력해 주세요.`);
    } else {
      let solar: { year: number; month: number; day: number } | null = parts;
      if (data.calendar === "lunar") {
        const conv = lunarToSolar(parts, data.isLeapMonth);
        solar = conv.ok ? conv.solar : null;
        if (!conv.ok) {
          issue(
            "birthDate",
            data.isLeapMonth
              ? "해당 연도에 그 달의 윤달이 없거나, 존재하지 않는 음력 날짜입니다."
              : "존재하지 않는 음력 날짜입니다.",
          );
        }
      } else if (!isRealSolarDate(parts)) {
        solar = null;
        issue("birthDate", "올바른 날짜가 아닙니다.");
      }
      if (solar && new Date(`${solar.year}-${pad(solar.month)}-${pad(solar.day)}T00:00:00`) > new Date()) {
        issue("birthDate", "미래의 날짜는 입력할 수 없습니다.");
      }
    }

    if (!data.timeUnknown && !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.birthTime)) {
      issue("birthTime", "출생시간을 입력하거나 '출생시간 모름'을 선택해 주세요.");
    }
  });

export type BirthInfoErrors = Partial<Record<keyof BirthInfo, string>>;

export const emptyBirthInfo = (): BirthInfo => ({
  name: "",
  gender: "female",
  birthDate: "",
  calendar: "solar",
  isLeapMonth: false,
  birthTime: "",
  timeUnknown: false,
  birthPlaceId: "",
});

/** Validates one person's birth info and returns either clean data or per-field messages. */
export function validateBirthInfo(
  value: BirthInfo,
): { ok: true; data: BirthInfo } | { ok: false; errors: BirthInfoErrors } {
  const result = birthInfoSchema.safeParse(value);
  if (result.success) {
    const d = result.data;
    const p = parseDate(d.birthDate)!;
    return {
      ok: true,
      data: {
        ...d,
        birthDate: `${p.year}-${pad(p.month)}-${pad(p.day)}`,
        isLeapMonth: d.calendar === "lunar" && d.isLeapMonth,
        birthTime: d.timeUnknown ? "" : d.birthTime,
      },
    };
  }
  const errors: BirthInfoErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof BirthInfo;
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}
