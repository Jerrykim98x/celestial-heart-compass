import { formatBirthLine, genderLabel } from "@/lib/domain/format";
import type { BirthInfo } from "@/lib/domain/types";

export function SubjectCard({ info, role }: { info: BirthInfo; role: string }) {
  return (
    <div className="panel flex items-center gap-4 rounded-sm px-5 py-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-primary/50 font-serif text-lg text-primary">
        {info.name.slice(0, 1)}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{role}</p>
        <p className="font-serif text-base text-foreground">
          {info.name} <span className="text-xs text-muted-foreground">· {genderLabel(info.gender)}</span>
        </p>
        <p className="truncate text-xs text-muted-foreground">{formatBirthLine(info)}</p>
      </div>
    </div>
  );
}
