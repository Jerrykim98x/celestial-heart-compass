import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, LogIn, Plus } from "lucide-react";

import { PageHero } from "@/components/layout/PageHero";
import { SubjectCard } from "@/components/report/SubjectCard";
import { Button } from "@/components/ui/button";
import { sampleReport, sampleSubjects } from "@/data/sample-report";

export const Route = createFileRoute("/mypage")({
  head: () => ({
    meta: [
      { title: "마이페이지 — 운명서고" },
      { name: "description", content: "저장한 출생정보와 지난 운세 리포트를 한곳에서 확인하세요." },
      { property: "og:title", content: "마이페이지 — 운명서고" },
      { property: "og:description", content: "나만의 운명 서고 — 저장된 프로필과 리포트 보관함." },
    ],
  }),
  component: MyPage,
});

const SAVED_REPORTS = [
  { id: sampleReport.id, title: "서연 × 도윤 연애 궁합", date: "2026.11.20", tag: "궁합", score: 87 },
  { id: "sample-002", title: "서연 — 2027 신년 운세", date: "2026.11.02", tag: "운세", score: null },
  { id: "sample-003", title: "서연 — 나의 사주 분석", date: "2026.10.14", tag: "사주", score: null },
];

function MyPage() {
  return (
    <>
      <PageHero kicker="My Archive" title="나의 서고" description="저장한 출생정보와 지난 리포트가 이곳에 보관됩니다." />
      <div className="mx-auto grid max-w-5xl gap-6 px-5 lg:grid-cols-[320px_1fr]">
        <aside className="panel frame-corners h-fit rounded-sm p-6 text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full border border-primary/60 font-serif text-3xl text-primary">
            客
          </span>
          <p className="mt-4 font-serif text-lg text-foreground">게스트</p>
          <p className="mt-1 text-xs text-muted-foreground">로그인하면 리포트를 영구 보관할 수 있어요.</p>
          <Button variant="gold" className="mt-6 w-full" disabled>
            <LogIn /> 로그인 (준비 중)
          </Button>
        </aside>

        <div className="space-y-6">
          <section className="panel rounded-sm p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">저장된 프로필</h2>
              <Button asChild variant="ghost" size="sm" className="text-primary">
                <Link to="/saju">
                  <Plus /> 추가
                </Link>
              </Button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <SubjectCard info={sampleSubjects[0]} role="나" />
              <SubjectCard info={sampleSubjects[1]} role="인연" />
            </div>
          </section>

          <section className="panel rounded-sm p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-foreground">리포트 보관함</h2>
            <ul className="mt-5 divide-y divide-border">
              {SAVED_REPORTS.map((r) => (
                <li key={r.id}>
                  <Link to="/report" className="group flex items-center gap-4 py-4">
                    <span className="rounded-sm border border-primary/40 px-2 py-1 text-xs text-gold-soft">{r.tag}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-base text-foreground group-hover:text-primary">{r.title}</p>
                      <p className="text-xs text-muted-foreground">{r.date}</p>
                    </div>
                    {r.score !== null && <span className="font-display text-xl text-primary">{r.score}</span>}
                    <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground/70">현재는 예시 목록입니다.</p>
          </section>
        </div>
      </div>
    </>
  );
}
