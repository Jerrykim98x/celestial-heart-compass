import { z } from "zod";

import type { BirthInfo } from "./types";

export const MIN_BIRTH_YEAR = 1900;

const isRealDate = (value: string) => {
  const [y = NaN, m = NaN, d = NaN] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};

export const birthInfoSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { message: "이름 또는 닉네임을 입력해 주세요." })
      .max(20, { message: "이름은 20자 이내로 입력해 주세요." }),
    gender: z.enum(["female", "male"], { message: "성별을 선택해 주세요." }),
    birthDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, { message: "생년월일을 입력해 주세요." })
      .refine(isRealDate, { message: "올바른 날짜가 아닙니다." })
      .refine((v) => Number(v.slice(0, 4)) >= MIN_BIRTH_YEAR, {
        message: `${MIN_BIRTH_YEAR}년 이후 날짜를 입력해 주세요.`,
      })
      .refine((v) => new Date(`${v}T00:00:00`) <= new Date(), {
        message: "미래의 날짜는 입력할 수 없습니다.",
      }),
    calendar: z.enum(["solar", "lunar"], { message: "양력 또는 음력을 선택해 주세요." }),
    birthTime: z.string(),
    timeUnknown: z.boolean(),
    birthCity: z
      .string()
      .trim()
      .min(1, { message: "출생 도시를 입력해 주세요." })
      .max(40, { message: "도시 이름은 40자 이내로 입력해 주세요." }),
  })
  .superRefine((data, ctx) => {
    if (data.timeUnknown) return;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.birthTime)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["birthTime"],
        message: "출생시간을 입력하거나 '출생시간 모름'을 선택해 주세요.",
      });
    }
  });

export type BirthInfoErrors = Partial<Record<keyof BirthInfo, string>>;

export const emptyBirthInfo = (): BirthInfo => ({
  name: "",
  gender: "female",
  birthDate: "",
  calendar: "solar",
  birthTime: "",
  timeUnknown: false,
  birthCity: "",
});

/** Validates one person's birth info and returns either clean data or per-field messages. */
export function validateBirthInfo(
  value: BirthInfo,
): { ok: true; data: BirthInfo } | { ok: false; errors: BirthInfoErrors } {
  const result = birthInfoSchema.safeParse(value);
  if (result.success) {
    const data = { ...result.data, birthTime: result.data.timeUnknown ? "" : result.data.birthTime };
    return { ok: true, data };
  }
  const errors: BirthInfoErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof BirthInfo;
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}
