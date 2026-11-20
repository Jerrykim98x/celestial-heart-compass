import { Body, HourAngle, Observer } from "astronomy-engine";

/**
 * Solar-time corrections at a longitude.
 * - local mean time  = UTC + longitude / 15 h
 * - apparent (true) solar time = Sun's local hour angle + 12 h  (astronomy-engine)
 * - equation of time = apparent − mean
 */
export function solarTimeAt(epochMs: number, latitude: number, longitude: number) {
  const localMeanMs = epochMs + (longitude / 15) * 3_600_000;
  const hourAngle = HourAngle(Body.Sun, new Date(epochMs), new Observer(latitude, longitude, 0));
  const apparentHours = (hourAngle + 12) % 24;
  const meanHours = (((localMeanMs / 3_600_000) % 24) + 24) % 24;
  let diffHours = apparentHours - meanHours;
  if (diffHours > 12) diffHours -= 24;
  if (diffHours < -12) diffHours += 24;
  const equationOfTimeMinutes = diffHours * 60;
  return {
    localMeanMs,
    trueSolarMs: localMeanMs + equationOfTimeMinutes * 60_000,
    equationOfTimeMinutes,
  };
}
