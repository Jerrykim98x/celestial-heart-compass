import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { BirthInfoErrors } from "@/lib/domain/birth-schema";
import type { BirthInfo } from "@/lib/domain/types";
import { LOCATIONS } from "@/lib/saju";

import { ChoiceGroup, FormField, FormInput } from "./FormField";

const DOMESTIC = LOCATIONS.filter((l) => l.country === "KR");
const ABROAD = LOCATIONS.filter((l) => l.country !== "KR");

interface BirthInfoFieldsProps {
  idPrefix: string;
  value: BirthInfo;
  onChange: (next: BirthInfo) => void;
  errors?: BirthInfoErrors;
}

/** Reusable birth-info field set used by both the personal and the compatibility forms. */
export function BirthInfoFields({ idPrefix, value, onChange, errors = {} }: BirthInfoFieldsProps) {
  const set = <K extends keyof BirthInfo>(key: K, v: BirthInfo[K]) => onChange({ ...value, [key]: v });
  const id = (f: string) => `${idPrefix}-${f}`;
  const [y = "", m = "", d = ""] = value.birthDate.split("-");
  const setDatePart = (index: 0 | 1 | 2, raw: string) => {
    const parts = [y, m, d];
    parts[index] = raw.replace(/\D/g, "").slice(0, index === 0 ? 4 : 2);
    set("birthDate", parts.join("-"));
  };
  const isLunar = value.calendar === "lunar";

  return (
    <div className="grid gap-6">
      <FormField id={id("name")} label="이름 또는 닉네임" error={errors.name}>
        <FormInput
          id={id("name")}
          value={value.name}
          maxLength={20}
          autoComplete="nickname"
          placeholder={idPrefix === "partner" ? "예) 도윤" : "예) 서연"}
          invalid={!!errors.name}
          onChange={(e) => set("name", e.target.value)}
        />
      </FormField>

      <FormField id={id("gender")} label="성별" error={errors.gender}>
        <ChoiceGroup
          id={id("gender")}
          ariaLabel="성별"
          value={value.gender}
          onChange={(v) => set("gender", v)}
          options={[
            { value: "female", label: "여성", sub: "坤" },
            { value: "male", label: "남성", sub: "乾" },
          ]}
        />
      </FormField>

      <FormField id={id("calendar")} label="양력 / 음력" error={errors.calendar}>
        <ChoiceGroup
          id={id("calendar")}
          ariaLabel="양력 또는 음력"
          value={value.calendar}
          onChange={(v) => onChange({ ...value, calendar: v, isLeapMonth: v === "lunar" ? value.isLeapMonth : false })}
          options={[
            { value: "solar", label: "양력" },
            { value: "lunar", label: "음력" },
          ]}
        />
      </FormField>

      <FormField
        id={id("birthYear")}
        label={isLunar ? "생년월일 (음력)" : "생년월일"}
        hint={isLunar ? "한국천문연구원 음력 기준" : undefined}
        error={errors.birthDate}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="grid flex-1 grid-cols-[1.4fr_1fr_1fr] gap-2" role="group" aria-label="생년월일">
            <FormInput
              id={id("birthYear")}
              inputMode="numeric"
              placeholder="년 (YYYY)"
              aria-label="출생 연도"
              value={y}
              invalid={!!errors.birthDate}
              onChange={(e) => setDatePart(0, e.target.value)}
            />
            <FormInput
              inputMode="numeric"
              placeholder="월"
              aria-label="출생 월"
              value={m}
              invalid={!!errors.birthDate}
              onChange={(e) => setDatePart(1, e.target.value)}
            />
            <FormInput
              inputMode="numeric"
              placeholder="일"
              aria-label="출생 일"
              value={d}
              invalid={!!errors.birthDate}
              onChange={(e) => setDatePart(2, e.target.value)}
            />
          </div>
          {isLunar && (
            <label
              htmlFor={id("isLeapMonth")}
              className="flex h-12 cursor-pointer items-center gap-3 rounded-sm border border-input bg-ink/50 px-4 text-sm text-muted-foreground transition-colors hover:border-primary/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:text-gold-soft"
            >
              <Checkbox
                id={id("isLeapMonth")}
                checked={value.isLeapMonth}
                onCheckedChange={(c) => set("isLeapMonth", c === true)}
              />
              윤달
            </label>
          )}
        </div>
      </FormField>

      <FormField id={id("birthTime")} label="출생시간" hint="출생지의 당시 시계 기준" error={errors.birthTime}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <FormInput
            id={id("birthTime")}
            type="time"
            value={value.timeUnknown ? "" : value.birthTime}
            disabled={value.timeUnknown}
            invalid={!!errors.birthTime}
            onChange={(e) => set("birthTime", e.target.value)}
            className="sm:flex-1"
          />
          <label
            htmlFor={id("timeUnknown")}
            className="flex h-12 cursor-pointer items-center gap-3 rounded-sm border border-input bg-ink/50 px-4 text-sm text-muted-foreground transition-colors hover:border-primary/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:text-gold-soft"
          >
            <Checkbox
              id={id("timeUnknown")}
              checked={value.timeUnknown}
              onCheckedChange={(c) => onChange({ ...value, timeUnknown: c === true, birthTime: c === true ? "" : value.birthTime })}
            />
            출생시간 모름
          </label>
        </div>
      </FormField>

      <FormField id={id("birthPlace")} label="출생 지역" hint="경도·시간대 보정에 사용됩니다" error={errors.birthPlaceId}>
        <Select value={value.birthPlaceId} onValueChange={(v) => set("birthPlaceId", v)}>
          <SelectTrigger
            id={id("birthPlace")}
            aria-invalid={!!errors.birthPlaceId || undefined}
            className="h-12 rounded-sm border-input bg-ink/50 px-4 text-base text-foreground focus:ring-primary/40 aria-[invalid=true]:border-destructive md:text-sm"
          >
            <SelectValue placeholder="출생 지역 선택" />
          </SelectTrigger>
          <SelectContent className="border-border bg-popover">
            <SelectGroup>
              <SelectLabel>국내</SelectLabel>
              {DOMESTIC.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.nameKo}
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>해외</SelectLabel>
              {ABROAD.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.nameKo}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </FormField>
    </div>
  );
}
