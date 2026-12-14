import { useQuery } from "@tanstack/react-query";
import { getWeather } from "@/api/openMeteo";
import { useWeatherStore } from "@/stores/weatherStore";

export function useActiveWeather() {
  const cities = useWeatherStore((state) => state.cities);
  const activeCityId = useWeatherStore((state) => state.activeCityId);
  const unit = useWeatherStore((state) => state.unit);
  const city = cities.find((item) => item.id === activeCityId);

  const query = useQuery({
    queryKey: ["weather", city?.latitude, city?.longitude, unit],
    queryFn: () => getWeather(city!.latitude, city!.longitude, unit),
    enabled: Boolean(city),
  });

  return { city, unit, ...query };
}
