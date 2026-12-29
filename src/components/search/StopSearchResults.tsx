import Link from "next/link";
import { BusApiError } from "@/lib/busApi";
import type { ApiErrorCode, BusStop } from "@/types/bus";
import { useFavoriteStops } from "@/hooks/useFavoriteStops";

const ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  INVALID_PARAMS: "검색어 또는 조건을 확인해주세요.",
  QUOTA_EXCEEDED: "금일 조회 한도가 초과되었습니다. 잠시후 다시 시도해주세요.",
  SERVICE_KEY_ERROR: "일시적인 문제발생. 잠시후 다시 시도해주세요.",
  UPSTREAM_ERROR: "일시적인 문제발생. 잠시후 다시 시도해주세요.",
  UPSTREAM_TIMEOUT: "응답이 늦습니다. 잠시후 다시 시도해주세요.",
};
const DEFAULT_ERROR_MESSAGE = "알수없는 에러 발생";

export interface StopSearchResultsProps {
  stops: BusStop[] | undefined;
  isIdle: boolean;
  isLoading: boolean;
  error: Error | null;
  isPlaceholderData: boolean;
}

export function StopSearchResults(props: StopSearchResultsProps) {
  const { favorites, isFavorite, addFavorite, removeFavorite } =
    useFavoriteStops();

  const stops = props.stops;
  const error = props.error;
  if (props.isIdle) return <p>정류장명 또는 번호를 2자 이상 입력해 주세요.</p>;
  if (props.isLoading) return <p>검색 중...</p>;
  if (error)
    return (
      <p>
        {error instanceof BusApiError
          ? ERROR_MESSAGES[error.code]
          : DEFAULT_ERROR_MESSAGE}
      </p>
    );
  if (!stops || stops.length === 0) return <p>검색 결과가 없어요.</p>;

  return (
    <ul className={props.isPlaceholderData ? "opacity-50" : ""}>
      {stops.map((item) => {
        const isUserFavorite = isFavorite(item.cityCode, item.nodeId);
        return (
          <li key={item.nodeId}>
            <Link href={`/stop/${item.cityCode}/${item.nodeId}`}>
              {item.nodeName}
            </Link>
            <button
              type="button"
              aria-pressed={isUserFavorite}
              aria-label={`${item.nodeName} 즐겨찾기`}
              disabled={favorites === null}
              onClick={() =>
                isUserFavorite
                  ? removeFavorite(item.cityCode, item.nodeId)
                  : addFavorite(item)
              }
            >
              {isUserFavorite ? "★" : "☆"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
