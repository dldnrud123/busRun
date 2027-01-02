import { errorResponse } from "@/lib/apiResponse";
import { fetchTagoText } from "@/lib/tagoClient";
import { groupArrivals, parseTagoResponse } from "@/lib/tagoNormalizer";
import { isCityCode } from "@/lib/typeGuards";
import { ArrivalsResponse, TagoRawArrival } from "@/types/bus";
import { NextRequest } from "next/server";

const ARRIVALS_PAGE_SIZE = "50";

export async function GET(request: NextRequest): Promise<Response> {

  const searchParams = request.nextUrl.searchParams;
  const cityCode = searchParams.get("cityCode");
  const nodeId = searchParams.get("nodeId");

  if (!isCityCode(cityCode) || !nodeId) {
    return errorResponse({
      code: "INVALID_PARAMS",
      message: "도시코드 또는 정류장 ID가 올바르지 않습니다",
    });
  }

  let text: string;

  try {
    text = await fetchTagoText(
      "ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList",
      {
        cityCode,
        nodeId,
        numOfRows: ARRIVALS_PAGE_SIZE,
        pageNo: "1",
      },
    );
  } catch (e) {
    const isTimeout = e instanceof Error && e.name === "TimeoutError";
    return errorResponse({
      code: isTimeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_ERROR",
      message: isTimeout ? "TAGO 호출시간 초과" : "TAGO 호출 실패",
    });
  }
  const result = parseTagoResponse<TagoRawArrival>(text);
  if (!result.ok) {
    return errorResponse(result.error);
  }
  const data = groupArrivals(result.items);
  const body: ArrivalsResponse = { ok: true, data, fetchedAt: Date.now() };

  return Response.json(body);
}
