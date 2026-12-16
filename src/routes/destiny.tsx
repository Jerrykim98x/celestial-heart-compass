import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { BirthInfoFields } from "@/components/forms/BirthInfoFields";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";
import { emptyBirthInfo, validateBirthInfo, type BirthInfoErrors } from "@/lib/domain/birth-schema";
import type { BirthInfo } from "@/lib/domain/types";
import { savePendingRequest } from "@/services/request-store";
import { toast } from "sonner";

export const Route = createFileRoute("/destiny")({
  head: () => ({
    meta: [
      { title: "솔로 인연운 — 운명서고" },
      { name: "description", content: "솔로인 나에게 언제 새로운 인연이 들어올 확률이 높은지, 어디서 어떤 사람을 만날지 사주·자미두수·점성술로 정밀 분석합니다." },
      { property: "og:title", content: "솔로 인연운 — 운명서고" },
      { property: "og:description", content: "향후 12개월 인연 골든타임과 만남 장소 TOP 4를 한눈에 확인하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DestinyPage,
});

function DestinyPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState<BirthInfo>(emptyBirthInfo);
  const [errors, setErrors] = useState<BirthInfoErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const revalidate = (next: BirthInfo) => {
    const res = validateBirthInfo(next);
    setErrors(res.ok ? {} : res.errors);
    return res;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const res = revalidate(me);
    if (!res.ok) {
      toast.error("입력하지 않은 항목을 확인해 주세요.");
      return;
    }
    savePendingRequest({ kind: "destiny", subjects: [res.data] });
    navigate({ to: "/report" });
  };

  return (
    <>
      <PageHero
        kicker="Destiny & New Love"
        title="솔로 인연운 집중 분석"
        description="언제 새로운 인연이 들어올 확률이 가장 높은지, 어디서 어떤 경로로 만날 가능성이 큰지 동서양 명리·점성 통합 엔진으로 읽어냅니다."
      />

      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-2xl px-5">
        <section className="panel frame-corners rounded-sm p-6 sm:p-8" aria-label="본인 출생정보">
          <h2 className="mb-8 flex items-center gap-3 text-lg font-semibold text-foreground">
            <span className="grid size-9 place-items-center border border-primary/60 font-serif text-base text-primary">
              逢
            </span>
            나의 출생정보
          </h2>
          <BirthInfoFields
            idPrefix="destiny-me"
            value={me}
            errors={errors}
            onChange={(v) => {
              setMe(v);
              if (submitted) revalidate(v);
            }}
          />
        </section>

        <div className="mx-auto mt-10 max-w-md text-center">
          <Button type="submit" variant="gold" size="xl" className="w-full">
            <Sparkles /> 인연운 시기 · 장소 분석하기
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">
            출생시간을 모르셔도 사주 삼주와 서양 점성술 기준으로 시기·만남 경로를 산출합니다.
          </p>
        </div>
      </form>
    </>
  );
}
