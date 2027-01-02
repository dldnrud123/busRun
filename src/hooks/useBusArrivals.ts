import { fetchArrivals } from "@/lib/busApi";
import { arrivalKeys } from "@/lib/queryKeys";
import { CityCode } from "@/types/bus";
import { useQuery } from "@tanstack/react-query";

const ARRIVALS_REFETCH_INTERVAL = 15 * 1000;
const ARRIVAL_STOP_STALE_TIME = 10 * 1000;

export function useBusArrivals(cityCode: CityCode, nodeId: string) {
  return useQuery({
    queryKey: arrivalKeys.stop(cityCode, nodeId),
    queryFn: ({ signal }) => fetchArrivals(cityCode, nodeId, signal),
    staleTime: ARRIVAL_STOP_STALE_TIME,
    refetchInterval: ARRIVALS_REFETCH_INTERVAL,
  });
}
