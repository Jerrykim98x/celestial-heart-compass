import { Checkbox } from "@/components/ui/checkbox";
import type { BirthInfoErrors } from "@/lib/domain/birth-schema";
import type { BirthInfo } from "@/lib/domain/types";

import { ChoiceGroup, FormField, FormInput } from "./FormField";

const CITIES = ["서울", "부산", "인천", "대구", "대전", "광주", "울산", "수원", "제주", "도쿄", "뉴욕", "로스앤젤레스", "런던", "파리"];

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
  const today = new Date().toISOString().slice(0, 10);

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

      <div className="grid gap-6 sm:grid-cols-[1.4fr_1fr]">
        <FormField id={id("birthDate")} label="생년월일" error={errors.birthDate}>
          <FormInput
            id={id("birthDate")}
            type="date"
            min="1900-01-01"
            max={today}
            value={value.birthDate}
            invalid={!!errors.birthDate}
            onChange={(e) => set("birthDate", e.target.value)}
          />
        </FormField>
        <FormField id={id("calendar")} label="양력 / 음력" error={errors.calendar}>
          <ChoiceGroup
            id={id("calendar")}
            ariaLabel="양력 또는 음력"
            value={value.calendar}
            onChange={(v) => set("calendar", v)}
            options={[
              { value: "solar", label: "양력" },
              { value: "lunar", label: "음력" },
            ]}
          />
        </FormField>
      </div>

      <FormField id={id("birthTime")} label="출생시간" hint="시주(時柱) 계산에 사용됩니다" error={errors.birthTime}>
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

      <FormField id={id("birthCity")} label="출생 도시" hint="진태양시 보정에 사용됩니다" error={errors.birthCity}>
        <FormInput
          id={id("birthCity")}
          list={id("cities")}
          value={value.birthCity}
          maxLength={40}
          placeholder="예) 서울"
          invalid={!!errors.birthCity}
          onChange={(e) => set("birthCity", e.target.value)}
        />
        <datalist id={id("cities")}>
          {CITIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </FormField>
    </div>
  );
}
