import type { AstroPlacement } from "@/lib/domain/types";

export type ZodiacSignId =
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius"
  | "capricorn"
  | "aquarius"
  | "pisces";

export type AstroElement = "fire" | "earth" | "air" | "water";
export type AstroModality = "cardinal" | "fixed" | "mutable";

export type PlanetId =
  | "sun"
  | "moon"
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune"
  | "pluto";

export type AspectType = "conjunction" | "sextile" | "square" | "trine" | "opposition";

export interface PlanetPlacementDetail extends AstroPlacement {
  id: PlanetId;
  longitude: number;
  signId: ZodiacSignId;
  signKo: string;
  signGlyph: string;
  degreeInSign: number;
  degreeFormatted: string;
  houseNumber: number | null;
  retrograde: boolean;
  element: AstroElement;
  modality: AstroModality;
}

export interface AnglePoint {
  label: string;
  glyph: string;
  longitude: number;
  signId: ZodiacSignId;
  signKo: string;
  signGlyph: string;
  degreeFormatted: string;
}

export interface HouseCusp {
  house: number;
  longitude: number;
  signKo: string;
  signGlyph: string;
  degreeFormatted: string;
  theme: string;
}

export interface AstroAspect {
  bodyA: string;
  glyphA: string;
  bodyB: string;
  glyphB: string;
  type: AspectType;
  typeKo: string;
  symbol: string;
  exactAngle: number;
  actualAngle: number;
  orb: number;
  harmony: "harmonious" | "dynamic" | "neutral";
  interpretation: string;
}

export interface AstrologyAnalysisResult {
  timeKnown: boolean;
  utcInstantLabel: string;
  locationLabel: string;
  houseSystemLabel: string;
  sunSign: string;
  moonSign: string;
  ascendant: AnglePoint | null;
  midheaven: AnglePoint | null;
  placements: PlanetPlacementDetail[];
  houses: HouseCusp[];
  aspects: AstroAspect[];
  elements: Record<AstroElement, number>;
  modalities: Record<AstroModality, number>;
  dominantElement: AstroElement;
  dominantModality: AstroModality;
  coreSummary: string;
  keyInsights: string[];
  basis: string[];
}
