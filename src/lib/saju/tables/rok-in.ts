import type { Branch, Stem } from "../types";

/** 십간 녹(祿) 위치 — 십이운성 건록. 甲寅 乙卯 丙戊巳 丁己午 庚申 辛酉 壬亥 癸子. */
export const ROK: Record<Stem, Branch> = { 甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳", 己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子" };
/** 양간 양인(羊刃) 위치. 甲卯 丙戊午 庚酉 壬子. */
export const YANGIN: Partial<Record<Stem, Branch>> = { 甲: "卯", 丙: "午", 戊: "午", 庚: "酉", 壬: "子" };
/** 음간 월겁(月劫): 월지 본기가 겁재 — 乙寅 丁巳 辛申 癸亥. */
export const WOLGEOP: Partial<Record<Stem, Branch>> = { 乙: "寅", 丁: "巳", 辛: "申", 癸: "亥" };
