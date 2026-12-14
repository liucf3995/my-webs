import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchCities } from "@/api/openMeteo";
import { useDebounce } from "@/hooks/useDebounce";
import { useWeatherStore } from "@/stores/weatherStore";
import type { GeocodingResult } from "@/types/weather";
import { Input } from "@/components/ui/input";

export function CitySearch() {
  const [keyword, setKeyword] = useState("");
  const debounced = useDebounce(keyword, 300);
  const addCity = useWeatherStore((state) => state.addCity);

  const { data = [], isFetching } = useQuery({
    queryKey: ["cities", debounced],
    queryFn: () => searchCities(debounced),
    enabled: debounced.trim().length > 0,
  });

  function handleSelect(result: GeocodingResult) {
    addCity({
      id: String(result.id),
      name: result.name,
      country: result.country,
      admin1: result.admin1,
      latitude: result.latitude,
      longitude: result.longitude,
    });
    setKeyword("");
  }

  return (
    <div className="relative w-full max-w-xs">
      <Input
        value={keyword}
        placeholder="搜索城市，如 Tokyo"
        onChange={(event) => setKeyword(event.target.value)}
      />
      {keyword.trim() && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border bg-popover text-sm shadow-md">
          {isFetching && (
            <li className="px-3 py-2 text-muted-foreground">搜索中…</li>
          )}
          {!isFetching && data.length === 0 && (
            <li className="px-3 py-2 text-muted-foreground">没有匹配城市</li>
          )}
          {data.map((result) => (
            <li key={result.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left hover:bg-muted"
                onClick={() => handleSelect(result)}
              >
                {result.name}
                {result.admin1 ? ` · ${result.admin1}` : ""}
                {result.country ? ` · ${result.country}` : ""}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
