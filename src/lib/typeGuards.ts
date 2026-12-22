import type { CityCode } from "@/types/bus";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// "21" | "26"인지 검사하는 타입 가드
export function isCityCode(value: unknown): value is CityCode {
  return value === "21" || value === "26";
}
