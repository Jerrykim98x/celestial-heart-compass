import { Link } from "@tanstack/react-router";

import { BrandMark } from "./BrandMark";
import { NAV_ITEMS } from "./nav-items";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-ink/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <BrandMark />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            사주팔자, 자미두수, 서양 점성술로 당신과 인연의 이야기를 읽는 명리 서고.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3" aria-label="하단 메뉴">
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to} className="text-sm text-muted-foreground hover:text-primary">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted-foreground/70">
          © 2026 운명서고. 분석 결과는 참고용이며 삶의 선택은 언제나 당신의 몫입니다.
        </p>
      </div>
    </footer>
  );
}
