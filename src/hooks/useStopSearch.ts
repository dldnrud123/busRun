import { fetchStops } from "@/lib/busApi";
import { stopKeys } from "@/lib/queryKeys";
import type { CityCode } from "@/types/bus";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const MIN_KEYWORD_LENGTH = 2;
const STOP_SEARCH_STALE_TIME = 60 * 60 * 1000;

export function useStopSearch(cityCode: CityCode, keyword: string) {
  const trimmedKeyword = keyword.trim();
  const enabled = trimmedKeyword.length >= MIN_KEYWORD_LENGTH;
  return useQuery({
    queryKey: stopKeys.search(cityCode, trimmedKeyword),
    queryFn: ({ signal }) => fetchStops(cityCode, trimmedKeyword, signal),
    enabled,
    staleTime: STOP_SEARCH_STALE_TIME,
    placeholderData: keepPreviousData,
    gcTime: 60 * 60 * 1000,
  });
}
