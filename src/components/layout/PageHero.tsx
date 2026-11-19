import type { ReactNode } from "react";

import { OrnamentDivider } from "@/components/ornaments/Ornaments";

/** Compact title block for inner pages. */
export function PageHero({ kicker, title, description, children }: { kicker: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden starfield">
      <div className="mx-auto max-w-3xl px-5 pb-10 pt-14 text-center md:pt-20">
        <p className="animate-fade-up font-display text-sm uppercase tracking-[0.35em] text-primary">{kicker}</p>
        <h1 className="mt-4 animate-fade-up text-3xl font-semibold text-foreground sm:text-4xl md:text-5xl">{title}</h1>
        <OrnamentDivider className="mt-6" />
        {description && (
          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
