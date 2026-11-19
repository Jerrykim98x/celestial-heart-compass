import type { FiveElement } from "@/lib/domain/types";

export const ELEMENT_META: Record<FiveElement, { label: string; hanja: string; text: string; bg: string; border: string }> = {
  wood: { label: "목", hanja: "木", text: "text-wood", bg: "bg-wood", border: "border-wood/50" },
  fire: { label: "화", hanja: "火", text: "text-fire", bg: "bg-fire", border: "border-fire/50" },
  earth: { label: "토", hanja: "土", text: "text-earth", bg: "bg-earth", border: "border-earth/50" },
  metal: { label: "금", hanja: "金", text: "text-metal", bg: "bg-metal", border: "border-metal/50" },
  water: { label: "수", hanja: "水", text: "text-water", bg: "bg-water", border: "border-water/50" },
};
