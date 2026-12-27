// - 의도: 저장소를 React에 연결하는 다리야.

import {
  addFavorite,
  getFavoritesServerSnapshot,
  getFavoritesSnapshot,
  removeFavorite,
  subscribeFavorites,
  updateFavoriteAlias,
} from "@/lib/favoriteStore";
import type { CityCode, FavoriteStop } from "@/types/bus";
import { useSyncExternalStore } from "react";

export function useFavoriteStops() {
  const favorites: FavoriteStop[] | null = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getFavoritesServerSnapshot,
  );

  function isFavorite(cityCode: CityCode, nodeId: string): boolean {
    if (!favorites) return false;
    return favorites.some(
      (item) => item.cityCode === cityCode && item.nodeId === nodeId,
    );
  }

  return {
    favorites,
    addFavorite,
    updateFavoriteAlias,
    removeFavorite,
    isFavorite,
  };
}
