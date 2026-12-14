import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CityCardList } from "@/components/CityCardList";
import { CitySearch } from "@/components/CitySearch";
import { useWeatherStore } from "@/stores/weatherStore";
import { CurrentWeather } from "@/components/CurrentWeather";
import { DailyForecast } from "@/components/DailyForecast";
import { HourlyChart } from "@/components/HourlyChart";
import { useActiveWeather } from "@/hooks/useActiveWeather";
import { CityCompareChart } from "@/components/CityCompareChart";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";


export default function App() {
  const unit = useWeatherStore((state) => state.unit);
  const setUnit = useWeatherStore((state) => state.setUnit);
  const { city, data, isPending, isError, error } = useActiveWeather();

  const addCity = useWeatherStore((state) => state.addCity);
  const { loading: locating, error: locationError, locate } = useGeolocation();

  const online = useOnlineStatus();

  async function handleLocate() {
    const coords = await locate();
    if (!coords) return;
    addCity({
      id: "current-location",
      name: "当前位置",
      latitude: coords.latitude,
      longitude: coords.longitude,
      isCurrentLocation: true,
    });
  }


  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">实时天气 Dashboard</h1>
            <Badge variant="secondary">Open-Meteo</Badge>
            {!online && <Badge variant="destructive">离线模式</Badge>}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" disabled={locating} onClick={handleLocate}>
              {locating ? "定位中…" : "定位当前位置"}
            </Button>
            <Button
              variant={unit === "celsius" ? "default" : "outline"}
              onClick={() => setUnit("celsius")}
            >
              °C
            </Button>
            <Button
              variant={unit === "fahrenheit" ? "default" : "outline"}
              onClick={() => setUnit("fahrenheit")}
            >
              °F
            </Button>
          </div>
        </div>
        {locationError && (
          <p className="text-sm text-destructive">{locationError}</p>
        )}
        <CitySearch />
        <CityCardList />
        {!city && <p className="text-sm text-muted-foreground">请先选择一个城市。</p>}
        {city && isPending && <p className="text-sm text-muted-foreground">正在加载天气…</p>}
        {isError && (
          <p className="text-sm text-destructive">
            {error instanceof Error ? error.message : "天气加载失败"}
          </p>
        )}
        {city && data && (
          <>
            <CurrentWeather city={city} forecast={data} />
            <HourlyChart forecast={data} />
            <DailyForecast forecast={data} />
            <CityCompareChart />
          </>
        )}
      </div>
    </div>
  );
}
