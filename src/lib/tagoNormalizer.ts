// 파일 역할: TAGO 원본 응답 -> 앱 DTO 변환 (BFF 전용)

import type { TagoResponse, ApiError, ApiErrorCode } from "@/types/bus";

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
    text.match(/<returnAuthMsg>([^<]*)<\/returnAuthMsg>/)?.[1] ?? "UNKNOWN";

  // 3. mapTagoErrorCode로 ApiError 구성 (upstreamCode 포함)
  return {
    code: mapTagoErrorCode(upstreamCode),
    message: upstreamMessage,
    upstreamCode: upstreamCode,
  };
}


