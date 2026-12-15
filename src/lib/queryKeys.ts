import type { CityCode } from "@/types/bus";

export const stopKeys = {
  all: ["stops"] as const,
  search: (cityCode: CityCode, keyword: string) =>
    [...stopKeys.all, "search", cityCode, keyword] as const,
};
