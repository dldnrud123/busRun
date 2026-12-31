"use client";

import { useFavoriteStops } from "@/hooks/useFavoriteStops";
import Link from "next/link";

export function FavoriteStopList() {
  // 1. 훅에서 필요한 것만 꺼내기 (목록, 해제 함수)
  const { favorites, removeFavorite } = useFavoriteStops();

  if (favorites === null) return <p>불러오는 중</p>;
  if (favorites.length === 0) return <p>즐겨찾기를 추가해주세요</p>;

  return (
    <ul>
      {favorites.map((item) => {
        return (
          <li key={`${item.nodeId}_${item.cityCode}`}>
            <Link href={`/stop/${item.cityCode}/${item.nodeId}`}>
              {item.alias || item.nodeName}
            </Link>
            <button
              type="button"
              aria-label={`${item.nodeName} 즐겨찾기 해제`}
              onClick={() => removeFavorite(item.cityCode, item.nodeId)}
            >
              ★
            </button>
          </li>
        );
      })}
    </ul>
  );
}
