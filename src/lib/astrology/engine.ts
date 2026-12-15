import * as Astronomy from "astronomy-engine";

import { placeName } from "@/lib/domain/format";
import type { BirthInfo } from "@/lib/domain/types";
import { findLocation, type SajuChart } from "@/lib/saju";
import { ASPECT_DEFS, ELEMENT_KO, HOUSE_THEMES, MODALITY_KO, PLANETS, ZODIAC_SIGNS } from "./tables";
import type {
  AnglePoint,
  AstroAspect,
  AstroElement,
  AstrologyAnalysisResult,
  AstroModality,
  HouseCusp,
  PlanetId,
  PlanetPlacementDetail,
} from "./types";

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function angularDiff(a: number, b: number): number {
  const diff = Math.abs(norm360(a) - norm360(b));
  return diff > 180 ? 360 - diff : diff;
}

function formatDegreeInSign(lon: number): { signIndex: number; degreeInSign: number; formatted: string } {
  const clean = norm360(lon);
  const signIndex = Math.floor(clean / 30) % 12;
  const degreeInSign = clean - signIndex * 30;
  const deg = Math.floor(degreeInSign);
  const min = Math.floor((degreeInSign - deg) * 60);
  return {
    signIndex,
    degreeInSign,
    formatted: `${deg}°${String(min).padStart(2, "0")}'`,
  };
}

function makeAnglePoint(label: string, glyph: string, longitude: number): AnglePoint {
  const clean = norm360(longitude);
  const { signIndex, formatted } = formatDegreeInSign(clean);
  const sign = ZODIAC_SIGNS[signIndex] ?? ZODIAC_SIGNS[0]!;
  return {
    label,
    glyph,
    longitude: clean,
    signId: sign.id,
    signKo: sign.ko,
    signGlyph: sign.glyph,
    degreeFormatted: formatted,
  };
}

const PLANET_BODY_MAP: Record<PlanetId, Astronomy.Body> = {
  sun: Astronomy.Body.Sun,
  moon: Astronomy.Body.Moon,
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
  pluto: Astronomy.Body.Pluto,
};

function geocentricLongitude(body: Astronomy.Body, time: Astronomy.AstroTime): number {
  const vec = Astronomy.GeoVector(body, time, true);
  const ecl = Astronomy.Ecliptic(vec);
  return norm360(ecl.elon);
}

function meanObliquityDeg(time: Astronomy.AstroTime): number {
  const T = time.ut / 36525.0;
  return 23.43929111 - 0.013004167 * T - 1.6389e-7 * T * T + 5.036e-7 * T * T * T;
}

function computeAscAndMc(time: Astronomy.AstroTime, latitudeDeg: number, longitudeDeg: number): {
  asc: number;
  mc: number;
  ramc: number;
  eps: number;
} {
  const gastHours = Astronomy.SiderealTime(time);
  const ramc = norm360(gastHours * 15 + longitudeDeg);
  const eps = meanObliquityDeg(time);

  const ramcRad = ramc * DEG2RAD;
  const epsRad = eps * DEG2RAD;
  const latRad = latitudeDeg * DEG2RAD;

  const mc = norm360(Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(epsRad)) * RAD2DEG);
  const asc = norm360(
    Math.atan2(
      Math.cos(ramcRad),
      -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad)),
    ) * RAD2DEG,
  );

  return { asc, mc, ramc, eps };
}

function raToEclipticLon(raDeg: number, epsDeg: number): number {
  const raRad = norm360(raDeg) * DEG2RAD;
  const epsRad = epsDeg * DEG2RAD;
  return norm360(Math.atan2(Math.sin(raRad), Math.cos(raRad) * Math.cos(epsRad)) * RAD2DEG);
}

function solvePlacidusCusp(
  baseRaDeg: number,
  fraction: number,
  isDiurnal: boolean,
  latDeg: number,
  epsDeg: number,
): number {
  const latRad = latDeg * DEG2RAD;
  const epsRad = epsDeg * DEG2RAD;
  let lon = raToEclipticLon(baseRaDeg + fraction * 90, epsDeg);

  for (let i = 0; i < 16; i += 1) {
    const lonRad = lon * DEG2RAD;
    const sinDec = Math.sin(epsRad) * Math.sin(lonRad);
    const dec = Math.asin(Math.max(-0.9999, Math.min(0.9999, sinDec)));
    const x = Math.tan(latRad) * Math.tan(dec);
    if (Math.abs(x) >= 0.9999) {
      return raToEclipticLon(baseRaDeg + fraction * 90, epsDeg);
    }
    const adDeg = Math.asin(x) * RAD2DEG;
    const semiArc = isDiurnal ? 90 + adDeg : 90 - adDeg;
    const targetRa = norm360(baseRaDeg + fraction * semiArc);
    lon = raToEclipticLon(targetRa, epsDeg);
  }
  return lon;
}

function computeHouses(
  asc: number,
  mc: number,
  ramc: number,
  eps: number,
  latDeg: number,
): { cusps: number[]; systemLabel: string } {
  // 극지방(|위도| >= 65°)에서는 Placidus 왜곡을 막기 위해 Whole Sign 적용
  if (Math.abs(latDeg) >= 65) {
    const ascSignStart = Math.floor(asc / 30) * 30;
    const cusps = Array.from({ length: 12 }, (_, idx) => norm360(ascSignStart + idx * 30));
    return { cusps, systemLabel: "홀사인(Whole Sign)" };
  }

  const ic = norm360(mc + 180);
  const desc = norm360(asc + 180);
  const raic = norm360(ramc + 180);

  const c11 = solvePlacidusCusp(ramc, 1 / 3, true, latDeg, eps);
  const c12 = solvePlacidusCusp(ramc, 2 / 3, true, latDeg, eps);
  const c2 = solvePlacidusCusp(raic, 1 / 3, false, latDeg, eps);
  const c3 = solvePlacidusCusp(raic, 2 / 3, false, latDeg, eps);

  const cusps = [
    asc,                // 1하우스
    c2,                 // 2하우스
    c3,                 // 3하우스
    ic,                 // 4하우스
    norm360(c11 + 180), // 5하우스
    norm360(c12 + 180), // 6하우스
    desc,               // 7하우스
    norm360(c2 + 180),  // 8하우스
    norm360(c3 + 180),  // 9하우스
    mc,                 // 10하우스
    c11,                // 11하우스
    c12,                // 12하우스
  ];

  return { cusps, systemLabel: "플라시더스(Placidus)" };
}

function locateHouseForLongitude(lon: number, cusps: number[]): number {
  const target = norm360(lon);
  for (let i = 0; i < 12; i += 1) {
    const start = cusps[i] ?? 0;
    const end = cusps[(i + 1) % 12] ?? 0;
    const span = norm360(end - start);
    const offset = norm360(target - start);
    if (offset < span) {
      return i + 1;
    }
  }
  return 1;
}

function resolveBirthUtcDate(info: BirthInfo, saju: SajuChart | null): { date: Date; timeKnown: boolean; label: string } | null {
  const norm = saju?.normalized.status === "computed" ? saju.normalized.value : null;
  if (norm?.utcInstant) {
    const parsed = new Date(norm.utcInstant);
    if (!Number.isNaN(parsed.getTime())) {
      const label = `${norm.utcInstant.slice(0, 10).replaceAll("-", ".")} ${norm.utcInstant.slice(11, 16)} UTC`;
      return { date: parsed, timeKnown: norm.timeKnown, label };
    }
  }

  // 출생시간 미상 또는 선행 정규화 부재 시 정오(12:00 KST = 03:00 UTC) 기준 행성 위치 산출
  const solar = norm?.solarDate;
  const [rawY, rawM, rawD] = info.birthDate.split("-").map(Number);
  const y = solar?.year ?? rawY;
  const m = solar?.month ?? rawM;
  const d = solar?.day ?? rawD;
  if (!y || !m || !d) return null;

  if (!info.timeUnknown && info.birthTime) {
    const [hh, mm] = info.birthTime.split(":").map(Number);
    if (hh !== undefined && mm !== undefined && !Number.isNaN(hh) && !Number.isNaN(mm)) {
      const utcMs = Date.UTC(y, m - 1, d, hh - 9, mm, 0);
      const dt = new Date(utcMs);
      return {
        date: dt,
        timeKnown: true,
        label: `${dt.toISOString().slice(0, 10).replaceAll("-", ".")} ${dt.toISOString().slice(11, 16)} UTC`,
      };
    }
  }

  const noonUtc = new Date(Date.UTC(y, m - 1, d, 3, 0, 0));
  return {
    date: noonUtc,
    timeKnown: false,
    label: `${y}.${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")} (출생시간 미상 · 정오 기준)`,
  };
}

export function calculateAstrologyChart(info: BirthInfo, saju: SajuChart | null): AstrologyAnalysisResult | null {
  const resolved = resolveBirthUtcDate(info, saju);
  if (!resolved) return null;

  const location = findLocation(info.birthPlaceId);
  const longitudeDeg =
    saju?.input.location.longitude ?? (location ? location.longitude : 126.978);
  const latitudeDeg =
    saju && "latitude" in saju.input.location && typeof saju.input.location.latitude === "number"
      ? saju.input.location.latitude
      : location && "latitude" in location && typeof location.latitude === "number"
        ? location.latitude
        : 37.5665;
  const locationLabel = `${placeName(info.birthPlaceId)} (위도 ${latitudeDeg.toFixed(2)}° · 경도 ${longitudeDeg.toFixed(2)}°)`;

  const astroTime = Astronomy.MakeTime(resolved.date);
  const beforeTime = Astronomy.MakeTime(new Date(resolved.date.getTime() - 30 * 60_000));
  const afterTime = Astronomy.MakeTime(new Date(resolved.date.getTime() + 30 * 60_000));

  let ascPoint: AnglePoint | null = null;
  let mcPoint: AnglePoint | null = null;
  let rawCusps: number[] = [];
  let houseSystemLabel = "출생시간 미상 (하우스 미산출)";

  if (resolved.timeKnown) {
    const { asc, mc, ramc, eps } = computeAscAndMc(astroTime, latitudeDeg, longitudeDeg);
    ascPoint = makeAnglePoint("상승점 (ASC)", "AC", asc);
    mcPoint = makeAnglePoint("천정 (MC)", "MC", mc);
    const houseRes = computeHouses(asc, mc, ramc, eps, latitudeDeg);
    rawCusps = houseRes.cusps;
    houseSystemLabel = houseRes.systemLabel;
  }

  const houses: HouseCusp[] = rawCusps.map((cuspLon, idx) => {
    const houseNum = idx + 1;
    const { signIndex, formatted } = formatDegreeInSign(cuspLon);
    const sign = ZODIAC_SIGNS[signIndex] ?? ZODIAC_SIGNS[0]!;
    return {
      house: houseNum,
      longitude: cuspLon,
      signKo: sign.ko,
      signGlyph: sign.glyph,
      degreeFormatted: formatted,
      theme: HOUSE_THEMES[houseNum] ?? "",
    };
  });

  const elements: Record<AstroElement, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  const modalities: Record<AstroModality, number> = { cardinal: 0, fixed: 0, mutable: 0 };

  const placements: PlanetPlacementDetail[] = PLANETS.map((p) => {
    const body = PLANET_BODY_MAP[p.id];
    const lon = geocentricLongitude(body, astroTime);
    const { signIndex, degreeInSign, formatted } = formatDegreeInSign(lon);
    const sign = ZODIAC_SIGNS[signIndex] ?? ZODIAC_SIGNS[0]!;

    let retrograde = false;
    if (p.id !== "sun" && p.id !== "moon") {
      const lonBefore = geocentricLongitude(body, beforeTime);
      const lonAfter = geocentricLongitude(body, afterTime);
      const delta = ((lonAfter - lonBefore + 540) % 360) - 180;
      retrograde = delta < 0;
    }

    const houseNumber = resolved.timeKnown && rawCusps.length === 12 ? locateHouseForLongitude(lon, rawCusps) : null;
    const houseLabel = houseNumber ? `${houseNumber}하우스` : "하우스 미상";

    elements[sign.element] += p.weight;
    modalities[sign.modality] += p.weight;

    const meaning = houseNumber
      ? `${p.role}이 ${sign.ko}(${sign.keyword})의 색채를 띠며, ${houseNumber}하우스(${HOUSE_THEMES[houseNumber]}) 영역에서 발현됩니다.`
      : `${p.role}이 ${sign.ko}(${sign.keyword})의 방식으로 드러납니다.`;

    return {
      id: p.id,
      body: retrograde ? `${p.ko} ℞` : p.ko,
      glyph: p.glyph,
      sign: `${sign.glyph} ${sign.ko} ${formatted}`,
      house: houseLabel,
      meaning,
      longitude: lon,
      signId: sign.id,
      signKo: sign.ko,
      signGlyph: sign.glyph,
      degreeInSign,
      degreeFormatted: formatted,
      houseNumber,
      retrograde,
      element: sign.element,
      modality: sign.modality,
    };
  });

  if (ascPoint) {
    const ascSign = ZODIAC_SIGNS.find((s) => s.id === ascPoint.signId);
    if (ascSign) {
      elements[ascSign.element] += 2;
      modalities[ascSign.modality] += 2;
    }
  }

  // 주요 애스펙트 계산 (10행성 + ASC/MC)
  const aspectBodies: { name: string; glyph: string; lon: number }[] = placements.map((p) => ({
    name: p.body.replace(" ℞", ""),
    glyph: p.glyph,
    lon: p.longitude,
  }));
  if (ascPoint) aspectBodies.push({ name: "상승점", glyph: "AC", lon: ascPoint.longitude });
  if (mcPoint) aspectBodies.push({ name: "천정", glyph: "MC", lon: mcPoint.longitude });

  const aspects: AstroAspect[] = [];
  for (let i = 0; i < aspectBodies.length; i += 1) {
    for (let j = i + 1; j < aspectBodies.length; j += 1) {
      const a = aspectBodies[i]!;
      const b = aspectBodies[j]!;
      const dist = angularDiff(a.lon, b.lon);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(dist - def.angle);
        if (orb <= def.orb) {
          aspects.push({
            bodyA: a.name,
            glyphA: a.glyph,
            bodyB: b.name,
            glyphB: b.glyph,
            type: def.type,
            typeKo: def.ko,
            symbol: def.symbol,
            exactAngle: def.angle,
            actualAngle: Math.round(dist * 10) / 10,
            orb: Math.round(orb * 10) / 10,
            harmony: def.harmony,
            interpretation: `${a.name}와 ${b.name}의 ${def.ko}(오브 ${orb.toFixed(1)}°) — ${def.summary}`,
          });
          break;
        }
      }
    }
  }
  aspects.sort((a, b) => a.orb - b.orb);

  const dominantElement = (Object.entries(elements) as [AstroElement, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "fire";
  const dominantModality = (Object.entries(modalities) as [AstroModality, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "cardinal";

  const sun = placements[0]!;
  const moon = placements[1]!;
  const venus = placements[3]!;
  const mars = placements[4]!;

  const coreSummary = ascPoint
    ? `${info.name}님의 네이탈 차트는 태양 ${sun.signKo} · 달 ${moon.signKo} · 상승점(ASC) ${ascPoint.signKo}의 삼각 축을 이룹니다. 전체 에너지는 ${ELEMENT_KO[dominantElement]} 원소와 ${MODALITY_KO[dominantModality]} 기질이 주도합니다.`
    : `${info.name}님의 차트는 태양 ${sun.signKo} · 달 ${moon.signKo}를 중심으로 ${ELEMENT_KO[dominantElement]} 원소와 ${MODALITY_KO[dominantModality]} 기질이 두드러집니다.`;

  const keyInsights: string[] = [
    `태양(${sun.sign}) · 달(${moon.sign}): ${sun.meaning} 내면 정서는 ${moon.signKo} 방식으로 안정을 찾습니다.`,
    `금성(${venus.sign}) · 화성(${mars.sign}): 관계에서는 ${venus.signKo}의 매력과 가치관을 중시하며, 행동과 열정은 ${mars.signKo} 방식으로 표출됩니다.`,
    ...(ascPoint
      ? [`상승점 ${ascPoint.signGlyph} ${ascPoint.signKo} ${ascPoint.degreeFormatted} · 천정 ${mcPoint?.signGlyph ?? ""} ${mcPoint?.signKo ?? ""} ${mcPoint?.degreeFormatted ?? ""}: 세상을 대하는 페르소나는 ${ascPoint.signKo}, 사회적 지향점은 ${mcPoint?.signKo ?? ""}에 놓여 있습니다.`]
      : []),
    ...(aspects[0] ? [`가장 정밀한 핵심 각도: ${aspects[0].interpretation}`] : []),
  ];

  const basis: string[] = [
    `천체력 엔진: Astronomy Engine (지심 시황경 · 광행차 보정 적용)`,
    `기준 시각: ${resolved.utcInstantLabel}`,
    `관측 좌표: ${locationLabel}`,
    `하우스 체계: ${houseSystemLabel}`,
  ];

  return {
    timeKnown: resolved.timeKnown,
    utcInstantLabel: resolved.utcInstantLabel,
    locationLabel,
    houseSystemLabel,
    sunSign: `${sun.signGlyph} ${sun.signKo}`,
    moonSign: `${moon.signGlyph} ${moon.signKo}`,
    ascendant: ascPoint,
    midheaven: mcPoint,
    placements,
    houses,
    aspects,
    elements,
    modalities,
    dominantElement,
    dominantModality,
    coreSummary,
    keyInsights,
    basis,
  };
}
