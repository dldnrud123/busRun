// 파일 역할: TAGO HTTP 호출 (serviceKey 주입, 타임아웃). 서버 전용

const TAGO_BASE_URL = "https://apis.data.go.kr/1613000";
const TAGO_TIMEOUT_MS = 5000;

// TAGO 호출 후 응답 본문을 text 그대로 반환 (파싱은 parseTagoResponse 담당)
export async function fetchTagoText(
  path: string, // 예: "BusSttnInfoInqireService/getSttnNoList"
  params: Record<string, string>, // cityCode, nodeNm 등
): Promise<string> {
  // 1. process.env.TAGO_SERVICE_KEY 읽기, 없으면 throw
  const serviceKey = process.env.TAGO_SERVICE_KEY;

  if (!serviceKey) {
    throw new Error("설정된 TAGO_SERVICE_KEY가 없습니다");
  }

  // 2. URLSearchParams로 serviceKey + params + _type=json 조립
  const searchParams = new URLSearchParams({
    serviceKey,
    ...params,
    _type: "json",
  });
  const url = `${TAGO_BASE_URL}/${path}?${searchParams}`;

  // 3. 타임아웃 걸고 호출
  const res = await fetch(url, {
    signal: AbortSignal.timeout(TAGO_TIMEOUT_MS),
    cache: "no-store",
  });

  // 4. 결과값 반환
  return res.text();
}
