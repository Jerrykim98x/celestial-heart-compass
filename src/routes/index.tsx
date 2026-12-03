import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { CelestialWheel } from "@/components/ornaments/CelestialWheel";
import { OrnamentDivider, SectionHeading } from "@/components/ornaments/Ornaments";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "운명서고 — 세 가지 운명의 언어로 읽는 당신의 이야기" },
      {
        name: "description",
        content: "사주팔자, 자미두수, 서양 점성술. 세 가지 관점에서 당신과 인연을 깊이 있게 분석하는 프리미엄 궁합·운세 서비스.",
      },
      { property: "og:title", content: "운명서고 — 세 가지 운명의 언어로 읽는 당신의 이야기" },
      { property: "og:description", content: "사주팔자, 자미두수, 서양 점성술로 읽는 나의 운세와 두 사람의 연애 궁합." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const SYSTEMS = [
  {
    hanja: "四柱",
    name: "사주팔자",
    en: "Four Pillars",
    desc: "태어난 해·달·날·시의 천간과 지지 여덟 글자로 타고난 기질과 오행의 균형, 대운의 흐름을 읽습니다.",
    points: ["오행 균형과 용신", "일간으로 보는 연애 성향", "대운·세운의 시기"],
  },
  {
    hanja: "紫微",
    name: "자미두수",
    en: "Purple Star Astrology",
    desc: "열두 궁에 배치된 백여 개의 별로 삶의 영역을 세밀하게 살핍니다. 부처궁으로 배우자 인연을 봅니다.",
    points: ["명궁과 성격의 핵심", "부처궁으로 보는 배우자", "사화로 읽는 인연의 변화"],
  },
  {
    hanja: "星",
    name: "서양 점성술",
    en: "Western Astrology",
    desc: "출생 순간의 하늘에 놓인 태양, 달, 금성, 화성의 위치로 감정과 사랑의 언어를 해석합니다.",
    points: ["태양·달·상승궁", "금성과 화성의 사랑 방식", "시너스트리 궁합"],
  },
];

const STEPS = [
  { no: "壹", title: "출생정보 입력", desc: "생년월일과 출생시간, 출생 도시를 입력합니다." },
  { no: "貳", title: "세 체계로 교차 분석", desc: "명식·명반·천궁도를 각각 산출해 서로 비교합니다." },
  { no: "參", title: "통합 리포트", desc: "공통된 메시지와 분석 근거를 한 권의 리포트로 정리합니다." },
];

function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden starfield">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-0 w-[min(980px,160vw)] -translate-x-1/2 -translate-y-1/2 opacity-20 md:opacity-30">
          <CelestialWheel className="w-full" />
        </div>
        <div className="relative mx-auto flex min-h-[calc(100svh-5rem)] max-w-4xl flex-col items-center justify-center px-5 py-24 text-center">
          <p className="animate-fade-up font-display text-xs uppercase tracking-[0.5em] text-primary sm:text-sm">
            四柱 · 紫微 · Astrology
          </p>
          <h1 className="mt-6 animate-fade-up text-4xl font-semibold leading-[1.25] text-foreground [animation-delay:120ms] sm:text-5xl md:text-6xl">
            세 가지 운명의 언어로
            <br />
            읽는 <span className="text-gold-foil">당신의 이야기</span>
          </h1>
          <OrnamentDivider className="mt-8 animate-fade-up [animation-delay:240ms]" />
          <p className="mt-8 max-w-xl animate-fade-up text-base leading-relaxed text-muted-foreground [animation-delay:320ms] sm:text-lg">
            사주팔자, 자미두수, 서양 점성술.
            <br />
            서로 다른 세 가지 관점에서 당신과 인연을 깊이 있게 분석합니다.
          </p>
          <div className="mt-10 flex w-full animate-fade-up flex-col gap-3 [animation-delay:420ms] sm:w-auto sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <Link to="/saju">
                나의 사주 분석하기 <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="gilded" size="xl">
              <Link to="/compatibility">두 사람의 궁합 알아보기</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHeading
          kicker="Three Languages of Fate"
          title="세 가지 분석 체계"
          description="하나의 관점만으로는 보이지 않는 결을, 동양의 명리와 서양의 천체학이 함께 비춥니다."
        />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {SYSTEMS.map((s) => (
            <article key={s.name} className="panel frame-corners group rounded-sm p-7 transition-transform duration-500 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <span className="font-serif text-4xl text-primary">{s.hanja}</span>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">{s.en}</span>
              </div>
              <h3 className="mt-8 text-xl font-semibold text-foreground">{s.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              <ul className="mt-6 space-y-2 border-t border-border pt-5">
                {s.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-sm text-foreground/80">
                    <span className="size-1 rotate-45 bg-primary" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-ink/50">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
          <SectionHeading kicker="How It Works" title="한 권의 운명 리포트가 완성되기까지" />
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
            {STEPS.map((s) => (
              <li key={s.no} className="text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full border border-primary/50 font-serif text-lg text-primary">
                  {s.no}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pt-20 text-center md:pt-28">
        <p className="font-serif text-2xl leading-relaxed text-foreground sm:text-3xl">
          인연은 우연처럼 오지만,
          <br />
          <span className="text-gold-foil">그 결은 이미 하늘에 적혀 있습니다.</span>
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild variant="gilded" size="xl">
            <Link to="/report">샘플 리포트 미리보기</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
