import { notImplemented } from "../computed";
import type { SajuChart } from "../types";

/**
 * 대운: direction from year-stem yin/yang × gender; start age from the time between birth and the
 * next/previous 節 (3 days = 1 year). 세운: year pillar of each 입춘 year. Next milestones.
 */
export function calculateLuck(): { daeun: SajuChart["daeun"]; seun: SajuChart["seun"] } {
  return { daeun: notImplemented("대운"), seun: notImplemented("세운") };
}
