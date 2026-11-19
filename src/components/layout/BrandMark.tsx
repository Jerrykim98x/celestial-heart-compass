import { Link } from "@tanstack/react-router";

import { SealMark } from "@/components/ornaments/Ornaments";

export function BrandMark() {
  return (
    <Link to="/" className="group flex items-center gap-3" aria-label="운명서고 홈">
      <SealMark char="書" className="transition-colors group-hover:bg-primary/10" />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-lg font-semibold tracking-wide text-foreground">운명서고</span>
        <span className="mt-1 font-display text-[10px] uppercase tracking-[0.3em] text-primary/80">
          運命書庫
        </span>
      </span>
    </Link>
  );
}
