import type { CityCode } from "@/types/bus";

const CITY_OPTIONS: { code: CityCode; label: string }[] = [
  {
    code: "21",
    label: "부산",
  },
  {
    code: "26",
    label: "울산",
  },
];

export interface StopSearchBarProps {
  cityCode: CityCode;
  keyword: string;
  onCityCodeChange: (cityCode: CityCode) => void;
  onKeywordChange: (keyword: string) => void;
}

export function StopSearchBar({
  cityCode,
  keyword,
  onCityCodeChange,
  onKeywordChange,
}: StopSearchBarProps) {
  return (
    <div>
      {CITY_OPTIONS.map((option) => (
        <button
          key={option.code}
          type="button"
          aria-pressed={option.code === cityCode}
          onClick={() => onCityCodeChange(option.code)}
          className={option.code === cityCode ? "font-bold" : ""}
        >
          {option.label}
        </button>
      ))}
      <input
        type="text"
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
        placeholder="정류장명 또는 5자리 번호 검색"
        aria-label="정류장 검색"
      />
      {keyword !== "" && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={() => onKeywordChange("")}
        >
          x
        </button>
      )}
    </div>
  );
}
