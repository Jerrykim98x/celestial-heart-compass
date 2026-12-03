import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { BirthInfoFields } from "@/components/forms/BirthInfoFields";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";
import { emptyBirthInfo, validateBirthInfo, type BirthInfoErrors } from "@/lib/domain/birth-schema";
import type { BirthInfo } from "@/lib/domain/types";
import { savePendingRequest } from "@/services/request-store";

export const Route = createFileRoute("/saju")({
  head: () => ({
    meta: [
      { title: "나의 사주 분석 — 운명서고" },
      { name: "description", content: "출생정보를 입력하고 사주팔자, 자미두수, 서양 점성술로 나의 운명을 분석해 보세요." },
      { property: "og:title", content: "나의 사주 분석 — 운명서고" },
      { property: "og:description", content: "세 가지 운명의 언어로 읽는 나의 기질과 연애 성향." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SajuPage,
});

const TIPS = [
  { t: "출생시간", d: "시주(時柱)가 출생시간으로 정해집니다. 모르시면 '출생시간 모름'을 선택하세요. 시주를 임의로 만들지 않습니다." },
  { t: "양력 / 음력", d: "음력 생일이라면 음력을 고르고, 윤달에 태어났다면 '윤달'에 체크해 주세요." },
  { t: "출생 지역", d: "출생지의 경도와 당시 표준시(서머타임 포함)를 반영해 시간을 보정합니다. 목록에 없는 지역은 가장 가까운 곳을 골라 주세요." },
];

function SajuPage() {
  const navigate = useNavigate();
  const [info, setInfo] = useState<BirthInfo>(emptyBirthInfo);
  const [errors, setErrors] = useState<BirthInfoErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (next: BirthInfo) => {
    setInfo(next);
    if (submitted) {
      const r = validateBirthInfo(next);
      setErrors(r.ok ? {} : r.errors);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const r = validateBirthInfo(info);
    if (!r.ok) {
      setErrors(r.errors);
      return;
    }
    savePendingRequest({ kind: "personal", subjects: [r.data] });
    navigate({ to: "/report" });
  };

  return (
    <>
      <PageHero
        kicker="My Four Pillars"
        title="나의 사주 분석"
        description="태어난 순간의 기록이 당신이라는 책의 첫 장이 됩니다. 정확할수록 해석은 깊어집니다."
      />
      <div className="mx-auto grid max-w-5xl gap-8 px-5 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit} noValidate className="panel frame-corners rounded-sm p-6 sm:p-10">
          <h2 className="mb-8 flex items-center gap-3 text-lg font-semibold text-foreground">
            <span className="font-serif text-primary">命</span> 출생정보
          </h2>
          <BirthInfoFields idPrefix="me" value={info} onChange={handleChange} errors={errors} />
          <Button type="submit" variant="gold" size="xl" className="mt-10 w-full">
            분석 시작하기 <ArrowRight />
          </Button>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            입력하신 정보는 분석에만 사용되며 외부에 공개되지 않습니다.
          </p>
        </form>
        <aside className="space-y-4">
          {TIPS.map((tip) => (
            <div key={tip.t} className="rounded-sm border border-border bg-ink/40 p-5">
              <p className="font-serif text-sm text-gold-soft">{tip.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tip.d}</p>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
