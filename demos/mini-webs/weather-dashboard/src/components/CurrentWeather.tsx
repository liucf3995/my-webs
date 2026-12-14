import { getWeatherLabel } from "@/api/openMeteo";
import type { City, WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CurrentWeather({
  city,
  forecast,
}: {
  city: City;
  forecast: WeatherForecast;
}) {
  const current = forecast.current;
  const tempUnit = forecast.current_units.temperature_2m;
  const windUnit = forecast.current_units.wind_speed_10m;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {city.name}
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            {getWeatherLabel(current.weather_code)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-4">
        <p className="text-4xl font-semibold">
          {Math.round(current.temperature_2m)}
          {tempUnit}
        </p>
        <p className="text-sm text-muted-foreground">
          体感 {Math.round(current.apparent_temperature)}
          {tempUnit}
        </p>
        <p className="text-sm text-muted-foreground">
          湿度 {current.relative_humidity_2m}%
        </p>
        <p className="text-sm text-muted-foreground">
          风速 {current.wind_speed_10m} {windUnit}
        </p>
      </CardContent>
    </Card>
  );
}
