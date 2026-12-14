import { getWeatherLabel } from "@/api/openMeteo";
import type { WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDay(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("zh-CN", {
    weekday: "short",
    month: "numeric",
    day: "numeric",
  });
}

export function DailyForecast({ forecast }: { forecast: WeatherForecast }) {
  const unit = forecast.current_units.temperature_2m;
  const days = forecast.daily.time.map((time, index) => ({
    time,
    label: getWeatherLabel(forecast.daily.weather_code[index]),
    max: forecast.daily.temperature_2m_max[index],
    min: forecast.daily.temperature_2m_min[index],
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>未来 7 天</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {days.map((day) => (
          <div key={day.time} className="rounded-lg border px-3 py-2">
            <p className="text-sm font-medium">{formatDay(day.time)}</p>
            <p className="text-xs text-muted-foreground">{day.label}</p>
            <p className="mt-2 text-sm">
              {Math.round(day.min)}
              {unit} / {Math.round(day.max)}
              {unit}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
