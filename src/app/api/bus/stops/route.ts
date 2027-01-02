// 파일 역할: 정류장 검색 BFF (쿼리 검증 -> TAGO 호출 -> DTO 변환)

import type { NextRequest } from "next/server";

import type {
  TagoRawStop,
  StopsResponse,
} from "@/types/bus";

import { fetchTagoText } from "@/lib/tagoClient";
import { parseTagoResponse, toBusStop } from "@/lib/tagoNormalizer";
import { isCityCode } from "@/lib/typeGuards";
import { errorResponse } from "@/lib/apiResponse";

const STOPS_PAGE_SIZE = "30"; // 매직 넘버 방지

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
