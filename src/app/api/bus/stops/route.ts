// 파일 역할: 정류장 검색 BFF (쿼리 검증 -> TAGO 호출 -> DTO 변환)

import type { NextRequest } from "next/server";

import type {
  CityCode,
  ApiErrorCode,
  ApiError,
  TagoRawStop,
  StopsResponse,
  ApiFailure,
} from "@/types/bus";

import { fetchTagoText } from "@/lib/tagoClient";
import { parseTagoResponse, toBusStop } from "@/lib/tagoNormalizer";

const STOPS_PAGE_SIZE = "30"; // 매직 넘버 방지

// "21" | "26"인지 검사하는 타입 가드
function isCityCode(value: string | null): value is CityCode {
  return value === "21" || value === "26";
}

// ApiErrorCode -> HTTP status
function toHttpStatus(code: ApiErrorCode): number {
  switch (code) {
    case "INVALID_PARAMS":
      return 400;

    case "QUOTA_EXCEEDED":
      return 429;

    case "SERVICE_KEY_ERROR":
      return 500;

    case "UPSTREAM_ERROR":
      return 502;

    case "UPSTREAM_TIMEOUT":
      return 504;
  }
}

// 실패 응답 공통 생성 (status는 error.code로 결정)
function errorResponse(error: ApiError): Response {
  const body: ApiFailure = {
    ok: false,
    error: error,
  };

  return Response.json(body, { status: toHttpStatus(error.code) });
}

export async function GET(request: NextRequest): Promise<Response> {
  const searchParams = request.nextUrl.searchParams;
  const cityCode = searchParams.get("cityCode");
  const keyword = searchParams.get("keyword")?.trim();

  if (!isCityCode(cityCode) || !keyword) {
    return errorResponse({
      code: "INVALID_PARAMS",
      message: "도시코드 또는 검색어가 올바르지 않습니다",
    });
  }

  let text: string;
  try {
    text = await fetchTagoText("BusSttnInfoInqireService/getSttnNoList", {
      cityCode,
      nodeNm: keyword,
      numOfRows: STOPS_PAGE_SIZE,
      pageNo: "1",
    });
  } catch (e) {
    const isTimeout = e instanceof Error && e.name === "TimeoutError";
    return errorResponse({
      code: isTimeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_ERROR",
      message: isTimeout ? "TAGO 호출시간 초과" : "TAGO 호출 실패",
    });
  }

  const result = parseTagoResponse<TagoRawStop>(text);
  if (!result.ok) {
    return errorResponse(result.error);
  }

  const data = result.items.map((item) => toBusStop(item, cityCode));

  const body: StopsResponse = { ok: true, data, fetchedAt: Date.now() };
  return Response.json(body);
}
