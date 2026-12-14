import { useWeatherStore } from "@/stores/weatherStore";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function CityCardList() {
  const cities = useWeatherStore((state) => state.cities);
  const activeCityId = useWeatherStore((state) => state.activeCityId);
  const compareIds = useWeatherStore((state) => state.compareIds);
  const setActiveCity = useWeatherStore((state) => state.setActiveCity);
  const toggleCompare = useWeatherStore((state) => state.toggleCompare);
  const removeCity = useWeatherStore((state) => state.removeCity);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cities.map((city) => {
        const active = city.id === activeCityId;
        const compared = compareIds.includes(city.id);
        return (
          <Card
            key={city.id}
            className={active ? "ring-2 ring-primary" : undefined}
          >
            <CardHeader className="gap-3">
              <button
                type="button"
                className="text-left"
                onClick={() => setActiveCity(city.id)}
              >
                <CardTitle>{city.name}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {[city.admin1, city.country].filter(Boolean).join(" · ")}
                </p>
              </button>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={compared}
                  onChange={() => toggleCompare(city.id)}
                />
                加入对比
              </label>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => removeCity(city.id)}
              >
                删除
              </Button>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}
