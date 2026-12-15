import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { BirthInfoFields } from "@/components/forms/BirthInfoFields";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";
import { emptyBirthInfo, validateBirthInfo, type BirthInfoErrors } from "@/lib/domain/birth-schema";
import type { BirthInfo, ReunionContactStatus } from "@/lib/domain/types";
import { savePendingRequest } from "@/services/request-store";
import { toast } from "sonner";

export const Route = createFileRoute("/reunion")({
  head: () => ({
    meta: [
      { title: "재회운 분석 — 운명서고" },
      { name: "description", content: "사주팔자, 자미두수, 서양 점성술과 이별 시점·연락 상태를 통합해 두 사람의 재회 가능성과 재접촉 타이밍을 분석합니다." },
      { property: "og:title", content: "재회운 분석 — 운명서고" },
      { property: "og:description", content: "남은 인연의 힘, 상대의 내면 온도, 향후 12개월 재회 골든타임을 정밀 진단합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReunionPage,
});

const CONTACT_OPTIONS: {
  value: ReunionContactStatus;
  label: string;
  description: string;
}[] = [
  {
    value: "contacting",
    label: "연락중",
    description: "가끔 또는 꾸준히 대화가 이어지고 있는 상태",
  },
  {
    value: "sns_only",
    label: "SNS만 연결",
    description: "직접 연락은 없지만 인스타·메신저 등 근황은 열려 있음",
  },
  {
    value: "no_contact",
    label: "연락하지 않음",
    description: "차단은 아니지만 서로 연락이 완전히 끊긴 상태",
  },
  {
    value: "blocked",
    label: "차단",
    description: "전화·메신저·SNS 등 주요 연락 창구가 막혀 있는 상태",
  },
];

const CURRENT_YEAR = new Date().getFullYear();
const BREAKUP_YEARS = Array.from({ length: 11 }, (_, idx) => CURRENT_YEAR - idx);
const BREAKUP_MONTHS = Array.from({ length: 12 }, (_, idx) => idx + 1);

function ReunionPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState<BirthInfo>(emptyBirthInfo);
  const [partner, setPartner] = useState<BirthInfo>(() => ({ ...emptyBirthInfo(), gender: "female" }));
  const [errors, setErrors] = useState<{ me: BirthInfoErrors; partner: BirthInfoErrors }>({ me: {}, partner: {} });
  const [submitted, setSubmitted] = useState(false);

  const [contactStatus, setContactStatus] = useState<ReunionContactStatus>("no_contact");
  const [breakupYear, setBreakupYear] = useState<string>("");
  const [breakupMonth, setBreakupMonth] = useState<string>("");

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
      toast.error("입력하지 않은 출생정보 항목을 확인해 주세요.");
      return;
    }

    const hasYear = breakupYear.trim() !== "";
    const hasMonth = breakupMonth.trim() !== "";
    if (hasYear !== hasMonth) {
      toast.error("이별 시점은 연도와 월을 함께 선택하거나 모두 비워 주세요.");
      return;
    }

    savePendingRequest({
      kind: "reunion",
      subjects: [a.data, b.data],
      reunion: {
        contactStatus,
        ...(hasYear && hasMonth
          ? { breakupYear: Number(breakupYear), breakupMonth: Number(breakupMonth) }
          : {}),
      },
    });
    navigate({ to: "/report" });
  };

  return (
    <>
      <PageHero
        kicker="Reunion Reading"
        title="두 사람의 재회운 심층 분석"
        description="사주팔자·자미두수·서양 점성술에 이별 시점의 운세 파동과 현재 연락 상태를 더해 재회 가능성과 재접촉 골든타임을 읽어냅니다."
      />

      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-6xl space-y-8 px-5">
        <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-12">
          <PersonCard title="본인" hanja="我">
            <BirthInfoFields
              idPrefix="reunion-me"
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
              再
            </span>
          </div>
          <PersonCard title="상대방 (헤어진 인연)" hanja="汝">
            <BirthInfoFields
              idPrefix="reunion-partner"
              value={partner}
              errors={errors.partner}
              onChange={(v) => {
                setPartner(v);
                if (submitted) revalidate(me, v);
              }}
            />
          </PersonCard>
        </div>

        {/* 이별 시점 및 현재 연락 상태 */}
        <section className="panel frame-corners rounded-sm p-6 sm:p-8" aria-label="이별 시점 및 현재 연락 상태">
          <h2 className="flex items-center gap-3 text-lg font-semibold text-foreground">
            <span className="grid size-9 place-items-center border border-primary/60 font-serif text-base text-primary">
              時
            </span>
            이별 시점 및 현재 관계 상태
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            현재 연락 상태에 맞는 현실적인 재접촉 전략과, 이별 시점의 운세 파동(충·형·해) 여부를 함께 진단합니다.
          </p>

          <div className="mt-6 space-y-6">
            <div>
              <p className="text-sm font-medium text-foreground">
                현재 연락 상태 <span className="text-primary">*</span>
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-label="현재 연락 상태">
                {CONTACT_OPTIONS.map((opt) => {
                  const active = contactStatus === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setContactStatus(opt.value)}
                      className={`rounded-sm border p-4 text-left transition-colors ${
                        active
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-ink/40 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm font-semibold ${active ? "text-gold-soft" : "text-foreground"}`}>
                          {opt.label}
                        </span>
                        <span
                          className={`size-2.5 rounded-full border ${
                            active ? "border-primary bg-primary" : "border-muted-foreground/50"
                          }`}
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{opt.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-border/70 pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-foreground">이별 시점 (선택 입력)</p>
                <span className="text-xs text-muted-foreground">입력 시 당시 세운·월운의 충·형 작용을 정밀 대조합니다</span>
              </div>
              <div className="mt-3 grid max-w-md grid-cols-2 gap-3">
                <div>
                  <label htmlFor="breakup-year" className="mb-1.5 block text-xs text-muted-foreground">
                    이별 연도
                  </label>
                  <select
                    id="breakup-year"
                    value={breakupYear}
                    onChange={(e) => setBreakupYear(e.target.value)}
                    className="h-10 w-full rounded-sm border border-border bg-ink/60 px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="">선택 안 함</option>
                    {BREAKUP_YEARS.map((y) => (
                      <option key={y} value={String(y)}>
                        {y}년
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="breakup-month" className="mb-1.5 block text-xs text-muted-foreground">
                    이별 월
                  </label>
                  <select
                    id="breakup-month"
                    value={breakupMonth}
                    onChange={(e) => setBreakupMonth(e.target.value)}
                    className="h-10 w-full rounded-sm border border-border bg-ink/60 px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="">선택 안 함</option>
                    {BREAKUP_MONTHS.map((m) => (
                      <option key={m} value={String(m)}>
                        {m}월
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto mt-10 max-w-md text-center">
          <Button type="submit" variant="gold" size="xl" className="w-full">
            <RotateCcw /> 재회운 심층 분석 요청
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">
            상대방의 출생시간을 모르셔도 사주·점성술 확정치 기준으로 분석할 수 있습니다.
          </p>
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
