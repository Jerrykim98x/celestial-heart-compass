import type { ReactNode } from "react";

/** Honest placeholder for a tab whose analysis is not implemented yet. */
export function PreparingPanel({ hanja, title, description, children }: { hanja: string; title: string; description: string; children?: ReactNode }) {
  return (
    <div className="panel frame-corners mx-auto max-w-2xl rounded-sm px-6 py-14 text-center sm:px-10">
      <span className="mx-auto grid size-14 place-items-center border border-primary/50 font-serif text-xl text-primary">{hanja}</span>
      <p className="mt-6 text-xs tracking-[0.3em] text-primary">준비 중</p>
      <h2 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">{title}</h2>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      {children && <div className="mt-8">{children}</div>}
    </div>
  );
}
