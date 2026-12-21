"use client";

import { useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useStopSearch } from "@/hooks/useStopSearch";
import { StopSearchBar } from "./StopSearchBar";
import type { CityCode } from "@/types/bus";
import { StopSearchResults } from "./StopSearchResults";

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_CITY_CODE: CityCode = "21";

export function StopSearchSection() {
  const [cityCode, setCityCode] = useState(DEFAULT_CITY_CODE);
  const [keyword, setKeyword] = useState("");

  const debouncedKeyword = useDebouncedValue(keyword, SEARCH_DEBOUNCE_MS);
  const { data, isLoading, error, isEnabled, isPlaceholderData } =
    useStopSearch(cityCode, debouncedKeyword);
  return (
    <section>
      <StopSearchBar
        cityCode={cityCode}
        keyword={keyword}
        onCityCodeChange={(inputCityCode) => setCityCode(inputCityCode)}
        onKeywordChange={(inputKeyword) => setKeyword(inputKeyword)}
      />
      <StopSearchResults
        stops={data}
        isIdle={!isEnabled}
        isLoading={isLoading}
        error={error}
        isPlaceholderData={isPlaceholderData}
      />
    </section>
  );
}
