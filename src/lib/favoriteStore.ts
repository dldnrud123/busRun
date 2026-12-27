import type { BusStop, CityCode, FavoriteStop } from "@/types/bus";
import { isCityCode, isRecord } from "./typeGuards";

const FAVORITES_KEY = "br:favorites";
const EMPTY_FAVORITES: FavoriteStop[] = [];

const listeners = new Set<() => void>();

export function subscribeFavorites(callback: () => void): () => void {
  listeners.add(callback);

  const handleStorage = function (e: StorageEvent) {
    if (e.key === FAVORITES_KEY) callback();
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener("storage", handleStorage);
    listeners.delete(callback);
  };
}

function isFavoriteStop(value: unknown): value is FavoriteStop {
  if (!isRecord(value)) return false;
  if (!isCityCode(value.cityCode)) return false;

  if (typeof value.nodeId !== "string") return false;
  if (typeof value.nodeName !== "string") return false;
  if (typeof value.createdAt !== "number") return false;

  if (value.nodeNo !== undefined && typeof value.nodeNo !== "string")
    return false;

  if (value.alias !== undefined && typeof value.alias !== "string")
    return false;

  return true;
}

function parseFavorites(raw: string | null): FavoriteStop[] {
  let parsed: unknown;

  if (!raw) return EMPTY_FAVORITES;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return EMPTY_FAVORITES;
  }
  if (!Array.isArray(parsed)) return EMPTY_FAVORITES;
  return parsed.filter(isFavoriteStop);
}

let cachedRaw: string | null = "";
let cachedFavorites: FavoriteStop[] = [];

export function getFavoritesSnapshot(): FavoriteStop[] {
  const raw = localStorage.getItem(FAVORITES_KEY);

  if (raw === cachedRaw) return cachedFavorites;

  cachedFavorites = parseFavorites(raw);
  cachedRaw = raw;

  return cachedFavorites;
}

export function getFavoritesServerSnapshot(): null {
  //   서버에는 localStorage가 없으니 null 고정
  return null;
}

// [쓰기]
function writeFavorites(next: FavoriteStop[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  listeners.forEach((listener) => {
    listener();
  });
}

export function addFavorite(stop: BusStop, alias?: string): void {
  const favorites = getFavoritesSnapshot();
  const isExist = favorites.some(
    (item) => item.cityCode === stop.cityCode && item.nodeId === stop.nodeId,
  );

  if (isExist) return;

  const newFavoriteStop: FavoriteStop = {
    ...stop,
    alias,
    createdAt: Date.now(),
  };
  writeFavorites([...favorites, newFavoriteStop]);
}

export function updateFavoriteAlias(
  cityCode: CityCode,
  nodeId: string,
  alias?: string,
): void {
  const favorites = getFavoritesSnapshot();
  const newFavorites = favorites.map((item) =>
    item.cityCode === cityCode && item.nodeId === nodeId
      ? { ...item, alias }
      : item,
  );

  writeFavorites(newFavorites);
}

export function removeFavorite(cityCode: CityCode, nodeId: string): void {
  const favorites = getFavoritesSnapshot();
  const newFavorites: FavoriteStop[] = favorites.filter(
    (item) => item.cityCode !== cityCode || item.nodeId !== nodeId,
  );

  writeFavorites(newFavorites);
}
