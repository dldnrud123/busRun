import type { CityCode } from "@/types/bus";

export const stopKeys = {
  all: ["stops"] as const,
  search: (cityCode: CityCode, keyword: string) =>
    [...stopKeys.all, "search", cityCode, keyword] as const,
};

export const arrivalKeys = {
  all: ["arrivals"] as const,
  stop: (cityCode: CityCode, nodeId: string) =>
    [...arrivalKeys.all, cityCode, nodeId] as const,
};
