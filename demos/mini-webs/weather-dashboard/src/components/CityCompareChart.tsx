import { useQueries } from "@tanstack/react-query";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getWeather, getWeatherLabel } from "@/api/openMeteo";
import { useWeatherStore } from "@/stores/weatherStore";
import type { WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LINE_COLORS = ["#0ea5e9", "#f97316", "#22c55e", "#a855f7", "#e11d48", "#eab308"];

function slice24(forecast: WeatherForecast) {
  const currentHour = forecast.current.time.slice(0, 13);
  const start = forecast.hourly.time.findIndex(
    (time) => time.slice(0, 13) === currentHour
  );
  const from = start === -1 ? 0 : start;
  return {
    times: forecast.hourly.time.slice(from, from + 24),
    temps: forecast.hourly.temperature_2m.slice(from, from + 24),
  };
}

function seriesName(name: string, id: string, used: Set<string>) {
  const key = used.has(name) ? `${name} (${id})` : name;
  used.add(key);
  return key;
}

export function CityCompareChart() {
  const cities = useWeatherStore((state) => state.cities);
  const compareIds = useWeatherStore((state) => state.compareIds);
  const unit = useWeatherStore((state) => state.unit);
  const selected = cities.filter((city) => compareIds.includes(city.id));

  const results = useQueries({
    queries: selected.map((city) => ({
      queryKey: ["weather", city.latitude, city.longitude, unit],
      queryFn: () => getWeather(city.latitude, city.longitude, unit),
    })),
  });

  const usedNames = new Set<string>();
  const series = selected.flatMap((city, index) => {
    const forecast = results[index]?.data;
    if (!forecast) return [];
    return [
      {
        city,
        forecast,
        name: seriesName(city.name, city.id, usedNames),
        hourly: slice24(forecast),
      },
    ];
  });

  const chartData = (series[0]?.hourly.times ?? []).map((time, hour) => {
    const row: Record<string, string | number> = {
      time: time.slice(11, 16),
    };
    for (const item of series) {
      const temperature = item.hourly.temps[hour];
      if (temperature !== undefined) {
        row[item.name] = Math.round(temperature);
      }
    }
    return row;
  });

  const tempUnit = series[0]?.forecast.current_units.temperature_2m ?? "°";
  const loading = results.some((result) => result.isPending);

  return (
    <Card>
      <CardHeader>
        <CardTitle>多城市对比</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {selected.length < 2 && (
          <p className="text-sm text-muted-foreground">至少勾选 2 个城市。</p>
        )}
        {loading && (
          <p className="text-sm text-muted-foreground">正在加载对比数据…</p>
        )}
        {chartData.length > 0 && (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={2} />
                <YAxis tick={{ fontSize: 12 }} unit={tempUnit} width={48} />
                <Tooltip />
                <Legend />
                {series.map((item, index) => (
                  <Line
                    key={item.city.id}
                    type="monotone"
                    dataKey={item.name}
                    stroke={LINE_COLORS[index % LINE_COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {series.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-medium">城市</th>
                  <th className="py-2 pr-3 font-medium">天气</th>
                  <th className="py-2 pr-3 font-medium">当前</th>
                  <th className="py-2 pr-3 font-medium">今日最低</th>
                  <th className="py-2 pr-3 font-medium">今日最高</th>
                  <th className="py-2 pr-3 font-medium">湿度</th>
                  <th className="py-2 font-medium">风速</th>
                </tr>
              </thead>
              <tbody>
                {series.map((item) => {
                  const current = item.forecast.current;
                  const daily = item.forecast.daily;
                  const windUnit = item.forecast.current_units.wind_speed_10m;
                  return (
                    <tr key={item.city.id} className="border-t">
                      <td className="py-2 pr-3">{item.name}</td>
                      <td className="py-2 pr-3">
                        {getWeatherLabel(current.weather_code)}
                      </td>
                      <td className="py-2 pr-3">
                        {Math.round(current.temperature_2m)}
                        {tempUnit}
                      </td>
                      <td className="py-2 pr-3">
                        {Math.round(daily.temperature_2m_min[0])}
                        {tempUnit}
                      </td>
                      <td className="py-2 pr-3">
                        {Math.round(daily.temperature_2m_max[0])}
                        {tempUnit}
                      </td>
                      <td className="py-2 pr-3">{current.relative_humidity_2m}%</td>
                      <td className="py-2">
                        {current.wind_speed_10m} {windUnit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
