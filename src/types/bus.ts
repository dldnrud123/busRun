// 1. 공통 (도시코드)
export type CityCode = "21" | "26";

// 2. TAGO 원본 (Raw)
export interface TagoResponse<TItem> {
  response: {
    header: {
      resultCode: string;
      resultMsg: string;
    };

    body: {
      items: "" | { item: TItem | TItem[] };
      numOfRows: number;
      pageNo: number;
      totalCount: number;
    };
  };
}

export interface TagoRawStop {
  nodeid: string;
  nodenm: string;
  nodeno?: number; // 옵션
  gpslati: number;
  gpslong: number;
}

export interface TagoRawArrival {
  nodeid: string;
  nodenm: string;
  routeid: string;
  routeno: number | string;
  routetp: string;
  arrprevstationcnt: number;
  vehicletp?: string; // 저상/일반/좌석
  arrtime: number;
}

// 3. 앱 DTO - 화면이 쓰는 모양
export interface BusStop {
  cityCode: CityCode;
  nodeId: string;
  nodeName: string;
  nodeNo?: string; // 옵션
}

export interface BusArrival {
  arrTimeSec: number;
  prevStationCnt: number;
  vehicleType?: string; // 값이 없는 경우 있음
}

export interface GroupedBusArrival {
  routeId: string;
  routeNo: string;
  routeType: string;
  arrivals: BusArrival[];
}

// 4. BFF 응답 Envelope / 에러 코드
export type ApiErrorCode =
  | "INVALID_PARAMS"
  | "QUOTA_EXCEEDED"
  | "SERVICE_KEY_ERROR"
  | "UPSTREAM_ERROR"
  | "UPSTREAM_TIMEOUT";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  upstreamCode?: string;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  fetchedAt: number;
}

export interface ApiFailure {
  ok: false;
  error: ApiError;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type StopsResponse = ApiResponse<BusStop[]>;

export type ArrivalsResponse = ApiResponse<GroupedBusArrival[]>;


// 5. 클라이언트 저장 (localStorage)
export interface FavoriteStop extends BusStop{
  alias?: string
  createdAt: number   // Date.now(), 등록순 정렬 기준
}