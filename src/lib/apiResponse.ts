import type {
  ApiErrorCode,
  ApiError,
  ApiFailure,
} from "@/types/bus";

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
export function errorResponse(error: ApiError): Response {
  const body: ApiFailure = {
    ok: false,
    error: error,
  };

  return Response.json(body, { status: toHttpStatus(error.code) });
}
