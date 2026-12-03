import { createFileRoute, Link } from "@tanstack/react-router";
import { LogIn, Plus } from "lucide-react";

import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/mypage")({
  head: () => ({
    meta: [
      { title: "마이페이지 — 운명서고" },
      { name: "description", content: "저장한 출생정보와 지난 운세 리포트를 한곳에서 확인하세요." },
      { property: "og:title", content: "마이페이지 — 운명서고" },
      { property: "og:description", content: "나만의 운명 서고 — 저장된 프로필과 리포트 보관함." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyPage,
});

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
          <p className="mt-1 text-xs text-muted-foreground">로그인하면 리포트를 보관할 수 있어요.</p>
          <Button variant="gold" className="mt-6 w-full" disabled>
            <LogIn /> 로그인 (준비 중)
          </Button>
        </aside>

        <div className="space-y-6">
          <section className="panel rounded-sm p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-foreground">저장된 프로필</h2>
            <div className="mt-5 rounded-sm border border-dashed border-border px-5 py-10 text-center">
              <p className="text-sm text-muted-foreground">저장된 프로필이 없습니다.</p>
              <p className="mt-1 text-xs text-muted-foreground/70">프로필 저장은 로그인 기능과 함께 제공될 예정입니다.</p>
              <Button asChild variant="gilded" size="sm" className="mt-5">
                <Link to="/saju">
                  <Plus /> 출생정보 입력하기
                </Link>
              </Button>
            </div>
          </section>

          <section className="panel rounded-sm p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-foreground">리포트 보관함</h2>
            <div className="mt-5 rounded-sm border border-dashed border-border px-5 py-10 text-center">
              <p className="text-sm text-muted-foreground">보관된 리포트가 없습니다.</p>
              <p className="mt-1 text-xs text-muted-foreground/70">리포트 저장은 로그인 기능과 함께 제공될 예정입니다.</p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
