import { cn } from "@/lib/utils";

const ZODIAC = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const ELEMENTS = ["木", "火", "土", "金", "水"];

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  // Round so server and client render identical attribute strings (avoids hydration mismatch).
  return { x: Math.round(r * Math.cos(a) * 100) / 100, y: Math.round(r * Math.sin(a) * 100) / 100 };
};

/** Decorative wheel blending the western zodiac, the twelve earthly branches and the five elements. */
export function CelestialWheel({ className }: { className?: string }) {
  const pentagon = ELEMENTS.map((_, i) => polar(100, i * 72));
  const star = [0, 2, 4, 1, 3].map((i) => polar(100, i * 72));

  return (
    <svg
      viewBox="-300 -300 600 600"
      className={cn("text-primary", className)}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <g className="animate-spin-slow" style={{ transformOrigin: "center", transformBox: "fill-box" }}>
        <circle r="292" strokeWidth="0.6" opacity="0.5" />
        <circle r="282" strokeWidth="0.4" opacity="0.35" />
        {Array.from({ length: 72 }).map((_, i) => {
          const a = polar(282, i * 5);
          const b = polar(i % 6 === 0 ? 270 : 276, i * 5);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth="0.6" opacity="0.5" />;
        })}
        {ZODIAC.map((g, i) => {
          const p = polar(252, i * 30 + 15);
          return (
            <text
              key={g}
              x={p.x}
              y={p.y}
              fill="currentColor"
              stroke="none"
              fontSize="18"
              textAnchor="middle"
              dominantBaseline="central"
              opacity="0.75"
            >
              {g + "\uFE0E"}
            </text>
          );
        })}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = polar(234, i * 30);
          const b = polar(270, i * 30);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth="0.5" opacity="0.4" />;
        })}
        <circle r="234" strokeWidth="0.6" opacity="0.5" />
      </g>

      <g className="animate-spin-slower" style={{ transformOrigin: "center", transformBox: "fill-box" }}>
        {BRANCHES.map((b, i) => {
          const p = polar(210, i * 30);
          return (
            <text
              key={b}
              x={p.x}
              y={p.y}
              fill="currentColor"
              stroke="none"
              fontSize="17"
              fontFamily="Noto Serif KR, serif"
              textAnchor="middle"
              dominantBaseline="central"
              opacity="0.6"
            >
              {b}
            </text>
          );
        })}
        <circle r="186" strokeWidth="0.5" opacity="0.45" strokeDasharray="2 6" />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = polar(124, i * 45 + 22.5);
          const b = polar(180, i * 45 + 22.5);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth="0.5" opacity="0.35" />;
        })}
      </g>

      <circle r="124" strokeWidth="0.6" opacity="0.5" />
      <polygon points={pentagon.map((p) => `${p.x},${p.y}`).join(" ")} strokeWidth="0.6" opacity="0.45" />
      <polygon points={star.map((p) => `${p.x},${p.y}`).join(" ")} strokeWidth="0.5" opacity="0.3" />
      {ELEMENTS.map((e, i) => {
        const p = polar(100, i * 72);
        return (
          <g key={e}>
            <circle cx={p.x} cy={p.y} r="15" className="fill-background" strokeWidth="0.7" opacity="0.9" />
            <text
              x={p.x}
              y={p.y}
              fill="currentColor"
              stroke="none"
              fontSize="14"
              fontFamily="Noto Serif KR, serif"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {e}
            </text>
          </g>
        );
      })}
      <circle r="26" strokeWidth="0.6" opacity="0.6" />
      <circle r="3" fill="currentColor" stroke="none" className="animate-twinkle" />
    </svg>
  );
}
