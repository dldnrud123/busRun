// 파일 역할: TAGO 원본 응답 -> 앱 DTO 변환 (BFF 전용)

import type {
  TagoResponse,
  TagoRawStop,
  BusStop,
  CityCode,
  ApiError,
  ApiErrorCode,
  TagoRawArrival,
  GroupedBusArrival,
  BusArrival,
} from "@/types/bus";

import { isRecord } from "./typeGuards";

/**
 * TAGO body.items를 항상 배열로 정규화한다.
 * - 0건: ""            -> []
 * - 1건: { item: T }   -> [T]
 * - N건: { item: T[] } -> T[]
 * - 런타임 방어: undefined/null -> []
 */
export function extractItems<TItem>(
  items: TagoResponse<TItem>["response"]["body"]["items"],
): TItem[] {
  // 1. items가 falsy면 빈 배열 반환
  if (!items) return [];

  // 2. items.item이 falsy면 빈 배열 반환
  if (!items.item) return [];

  // 3. items.item이 배열이면 그대로 반환
  if (Array.isArray(items.item)) return items.item;

  // 4. 아니면(객체 1개) 배열로 감싸서 반환
  return [items.item];
}

// 내부 결과 타입 (BFF 응답 envelope와 분리: fetchedAt 없음)
export type NormalizeResult<TItem> =
  | { ok: true; items: TItem[] }
  | { ok: false; error: ApiError };

// TAGO/공공데이터 코드 -> ApiErrorCode
function mapTagoErrorCode(code: string): ApiErrorCode {
  switch (code) {
    case "22":
      return "QUOTA_EXCEEDED";

    case "20":
    case "30":
    case "31":
    case "32":
      return "SERVICE_KEY_ERROR";

    case "10":
      return "INVALID_PARAMS";

    default:
      return "UPSTREAM_ERROR";
  }
}

// XML 응답이면 ApiError, 아니면 null
function detectTagoXmlError(text: string): ApiError | null {
  // 1. trim 후 '<'로 시작하지 않으면 null
  if (text.trim().charAt(0) !== "<") {
    return null;
  }

  const upstreamCode =
    text.match(/<returnReasonCode>([^<]*)<\/returnReasonCode>/)?.[1] ??
    "UNKNOWN";

  const upstreamMessage =
    text.match(/<returnAuthMsg>([^<]*)<\/returnAuthMsg>/)?.[1] ??
    "TAGO XML 오류";

  // 3. mapTagoErrorCode로 ApiError 구성 (upstreamCode 포함)
  return {
    code: mapTagoErrorCode(upstreamCode),
    message: upstreamMessage,
    upstreamCode: upstreamCode,
  };
}

// TAGO JSON 응답 모양인지 최소 검증 (items 내부 TItem 모양은 검증 안 함)
function isTagoResponse<TItem>(value: unknown): value is TagoResponse<TItem> {
  if (!isRecord(value)) return false;

  const response = value.response;

  if (!isRecord(response)) return false;

  const header = response.header;
  const body = response.body;

  if (!isRecord(header)) return false;
  if (!isRecord(body)) return false;
  if (typeof header.resultCode !== "string") return false;

  return true;
}

// 진입점: route는 이것만 호출
export function parseTagoResponse<TItem>(text: string): NormalizeResult<TItem> {
  const xmlError = detectTagoXmlError(text);

  // 1. XML 에러면 -> return 실패
  if (xmlError) return { ok: false, error: xmlError };

  // 2. 파싱 실패면 -> return 실패
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      ok: false,
      error: { code: "UPSTREAM_ERROR", message: "TAGO 응답 JSON 파싱 실패" },
    };
  }

  // 3. 형식 이상하면 -> return 실패
  if (!isTagoResponse<TItem>(parsed)) {
    return {
      ok: false,
      error: { code: "UPSTREAM_ERROR", message: "TAGO 응답 형식오류" },
    };
  }

  // 4. resultCode != "00"이면 -> return 실패
  const parsedHeader = parsed.response.header;
  if (parsedHeader.resultCode !== "00") {
    return {
      ok: false,
      error: {
        code: mapTagoErrorCode(parsedHeader.resultCode),
        message: parsedHeader.resultMsg,
        upstreamCode: parsedHeader.resultCode,
      },
    };
  }

  return { ok: true, items: extractItems(parsed.response.body.items) };
}

// TAGO 원본 정류장 -> 앱 DTO
export function toBusStop(raw: TagoRawStop, cityCode: CityCode): BusStop {
  return {
    cityCode: cityCode,
    nodeId: raw.nodeid,
    nodeName: raw.nodenm,
    nodeNo: raw.nodeno !== undefined ? String(raw.nodeno) : undefined,
  };
}

export function groupArrivals(raws: TagoRawArrival[]): GroupedBusArrival[] {

  const sortedRaws: TagoRawArrival[] = [...raws];
  sortedRaws.sort((a, b) => a.arrtime - b.arrtime);

  const groupedBusArrivalMap = new Map<string, GroupedBusArrival>();

  for (const raw of sortedRaws) {
    const busArrival: BusArrival = {
      arrTimeSec: raw.arrtime,
      prevStationCnt: raw.arrprevstationcnt,
      vehicleType: raw.vehicletp,
    };

    const group = groupedBusArrivalMap.get(raw.routeid);

    if (group) {
      group.arrivals.push(busArrival);
    } else {
      const groupBusArrival: GroupedBusArrival = {
        routeId: raw.routeid,
        routeNo: String(raw.routeno),
        routeType: raw.routetp,
        arrivals: [busArrival],
      };
      groupedBusArrivalMap.set(raw.routeid, groupBusArrival);
    }
  }

  const groupedBusArrivals: GroupedBusArrival[] = [];
  groupedBusArrivalMap.forEach((item) => groupedBusArrivals.push(item));

  return groupedBusArrivals;
}
