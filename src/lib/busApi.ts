/* 역할: 브라우저 -> BFF 호출 + BFF 실패 응답을 throw로 변환*/

import type {
  ApiError,
  ApiErrorCode,
  ArrivalsResponse,
  BusStop,
  CityCode,
  GroupedBusArrival,
  StopsResponse,
} from "@/types/bus";

export class BusApiError extends Error {
  code: ApiErrorCode;
  upstreamCode?: string;
  constructor(error: ApiError) {
    super(error.message);
    this.name = "BusApiError";
    this.code = error.code;
    this.upstreamCode = error.upstreamCode;
  }
}

export async function fetchStops(
  cityCode: CityCode,
  keyword: string,
  signal: AbortSignal,
): Promise<BusStop[]> {
  const searchParams = new URLSearchParams({ cityCode, keyword });

  let body: StopsResponse;
  try {
    const res = await fetch(`/api/bus/stops?${searchParams}`, { signal });
    body = await res.json();
  } catch (e) {
    const isAborted = e instanceof Error && e.name === "AbortError";
    if (isAborted) {
      throw e;
    } else {
      throw new BusApiError({
        code: "UPSTREAM_ERROR",
        message: "서버 응답을 받지 못했습니다",
      });
    }
  }

  if (body.ok === false) throw new BusApiError(body.error);
  return body.data;
}

export async function fetchArrivals(
  cityCode: CityCode,
  nodeId: string,
  signal: AbortSignal,
): Promise<GroupedBusArrival[]> {
  const searchParams = new URLSearchParams({ cityCode, nodeId });

  let body: ArrivalsResponse;
  try {
    const res = await fetch(`/api/bus/arrivals?${searchParams}`, {
      signal,
    });
    body = await res.json();
  } catch (e) {
    const isAborted = e instanceof Error && e.name === "AbortError";
    if (isAborted) {
      throw e;
    } else {
      throw new BusApiError({
        code: "UPSTREAM_ERROR",
        message: "서버 응답을 받지 못했습니다",
      });
    }
  }

  if (body.ok === false) throw new BusApiError(body.error);
  return body.data;
}
