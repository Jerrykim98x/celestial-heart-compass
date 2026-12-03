import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { BirthInfoFields } from "@/components/forms/BirthInfoFields";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";
import { emptyBirthInfo, validateBirthInfo, type BirthInfoErrors } from "@/lib/domain/birth-schema";
import type { BirthInfo } from "@/lib/domain/types";
import { savePendingRequest } from "@/services/request-store";
import { toast } from "sonner";

export const Route = createFileRoute("/compatibility")({
  head: () => ({
    meta: [
      { title: "연애 궁합 — 운명서고" },
      { name: "description", content: "두 사람의 출생정보로 사주 궁합, 자미두수 부처궁, 점성술 시너스트리를 함께 분석합니다." },
      { property: "og:title", content: "연애 궁합 — 운명서고" },
      { property: "og:description", content: "연애, 결혼, 재회까지 — 세 가지 관점으로 읽는 두 사람의 인연." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CompatibilityPage,
});

function CompatibilityPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState<BirthInfo>(emptyBirthInfo);
  const [partner, setPartner] = useState<BirthInfo>(() => ({ ...emptyBirthInfo(), gender: "male" }));
  const [errors, setErrors] = useState<{ me: BirthInfoErrors; partner: BirthInfoErrors }>({ me: {}, partner: {} });
  const [submitted, setSubmitted] = useState(false);

  const revalidate = (nextMe: BirthInfo, nextPartner: BirthInfo) => {
    const a = validateBirthInfo(nextMe);
    const b = validateBirthInfo(nextPartner);
    setErrors({ me: a.ok ? {} : a.errors, partner: b.ok ? {} : b.errors });
    return { a, b };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const { a, b } = revalidate(me, partner);
    if (!a.ok || !b.ok) {
      toast.error("입력하지 않은 항목을 확인해 주세요.");
      return;
    }
    savePendingRequest({ kind: "couple", subjects: [a.data, b.data] });
    navigate({ to: "/report" });
  };

  return (
    <>
      <PageHero
        kicker="Synastry of Two"
        title="두 사람의 연애 궁합"
        description="연애의 시작부터 결혼, 재회까지. 두 사람의 기운이 어떻게 만나고 흐르는지 살펴봅니다."
      />
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-6xl px-5">
        <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-12">
          <PersonCard title="본인" hanja="我">
            <BirthInfoFields
              idPrefix="me"
              value={me}
              errors={errors.me}
              onChange={(v) => {
                setMe(v);
                if (submitted) revalidate(v, partner);
              }}
            />
          </PersonCard>
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:block" aria-hidden="true">
            <span className="grid size-14 place-items-center rounded-full border border-primary bg-background font-serif text-xl text-primary shadow-gold">
              合
            </span>
          </div>
          <PersonCard title="상대방" hanja="汝">
            <BirthInfoFields
              idPrefix="partner"
              value={partner}
              errors={errors.partner}
              onChange={(v) => {
                setPartner(v);
                if (submitted) revalidate(me, v);
              }}
            />
          </PersonCard>
        </div>
        <div className="mx-auto mt-10 max-w-md text-center">
          <Button type="submit" variant="gold" size="xl" className="w-full">
            <Heart /> 궁합 분석 요청
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">상대방의 출생시간을 모르셔도 분석할 수 있습니다.</p>
        </div>
      </form>
    </>
  );
}

function PersonCard({ title, hanja, children }: { title: string; hanja: string; children: ReactNode }) {
  return (
    <section className="panel frame-corners rounded-sm p-6 sm:p-8" aria-label={`${title} 출생정보`}>
      <h2 className="mb-8 flex items-center gap-3 text-lg font-semibold text-foreground">
        <span className="grid size-9 place-items-center border border-primary/60 font-serif text-base text-primary">{hanja}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
