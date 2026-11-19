import { CelestialWheel } from "@/components/ornaments/CelestialWheel";

export function AnalyzingOverlay({ message = "세 가지 운명의 언어를 해석하고 있습니다" }: { message?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center" role="status" aria-live="polite">
      <CelestialWheel className="size-48 opacity-80 sm:size-64" />
      <p className="mt-8 font-serif text-lg text-foreground">{message}</p>
      <p className="mt-2 text-sm text-muted-foreground">사주팔자 · 자미두수 · 서양 점성술</p>
    </div>
  );
}
