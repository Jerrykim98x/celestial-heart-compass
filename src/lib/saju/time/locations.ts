import type { BirthLocation } from "../types";

/**
 * Built-in birth places (city centre coordinates, WGS84). The IANA zone supplies historical
 * offsets and DST; longitude/latitude feed the solar-time correction.
 */
export const LOCATIONS: readonly BirthLocation[] = [
  { id: "seoul", nameKo: "서울", country: "KR", latitude: 37.5665, longitude: 126.978, timeZone: "Asia/Seoul" },
  { id: "busan", nameKo: "부산", country: "KR", latitude: 35.1796, longitude: 129.0756, timeZone: "Asia/Seoul" },
  { id: "incheon", nameKo: "인천", country: "KR", latitude: 37.4563, longitude: 126.7052, timeZone: "Asia/Seoul" },
  { id: "daegu", nameKo: "대구", country: "KR", latitude: 35.8714, longitude: 128.6014, timeZone: "Asia/Seoul" },
  { id: "daejeon", nameKo: "대전", country: "KR", latitude: 36.3504, longitude: 127.3845, timeZone: "Asia/Seoul" },
  { id: "gwangju", nameKo: "광주", country: "KR", latitude: 35.1595, longitude: 126.8526, timeZone: "Asia/Seoul" },
  { id: "ulsan", nameKo: "울산", country: "KR", latitude: 35.5384, longitude: 129.3114, timeZone: "Asia/Seoul" },
  { id: "suwon", nameKo: "수원", country: "KR", latitude: 37.2636, longitude: 127.0286, timeZone: "Asia/Seoul" },
  { id: "jeju", nameKo: "제주", country: "KR", latitude: 33.4996, longitude: 126.5312, timeZone: "Asia/Seoul" },
  { id: "tokyo", nameKo: "도쿄", country: "JP", latitude: 35.6762, longitude: 139.6503, timeZone: "Asia/Tokyo" },
  { id: "new-york", nameKo: "뉴욕", country: "US", latitude: 40.7128, longitude: -74.006, timeZone: "America/New_York" },
  { id: "los-angeles", nameKo: "로스앤젤레스", country: "US", latitude: 34.0522, longitude: -118.2437, timeZone: "America/Los_Angeles" },
  { id: "london", nameKo: "런던", country: "GB", latitude: 51.5074, longitude: -0.1278, timeZone: "Europe/London" },
  { id: "paris", nameKo: "파리", country: "FR", latitude: 48.8566, longitude: 2.3522, timeZone: "Europe/Paris" },
];

export function findLocation(id: string): BirthLocation | undefined {
  return LOCATIONS.find((l) => l.id === id);
}
