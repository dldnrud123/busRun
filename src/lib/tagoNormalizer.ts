// 파일 역할: TAGO 원본 응답 -> 앱 DTO 변환 (BFF 전용)

import type { TagoResponse } from "@/types/bus";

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
  if (!items) {
    return [];
  }
  // 2. items.item이 falsy면 빈 배열 반환   
  else if (!items.item) {
    return [];
  }
  // 3. items.item이 배열이면 그대로 반환
  else if (Array.isArray(items.item)) {
    return items.item;
  }
  // 4. 아니면(객체 1개) 배열로 감싸서 반환
  else {
    return [items.item];
  }
}
