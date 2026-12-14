import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface HourlyPoint {
  time: string;
  temperature: number;
  precipitation: number;
}

function next24Hours(forecast: WeatherForecast): HourlyPoint[] {
  const currentHour = forecast.current.time.slice(0, 13);
  const start = forecast.hourly.time.findIndex(
    (time) => time.slice(0, 13) === currentHour
  );
  const from = start === -1 ? 0 : start;

  return forecast.hourly.time.slice(from, from + 24).map((time, index) => ({
    time: time.slice(11, 16),
    temperature: forecast.hourly.temperature_2m[from + index],
    precipitation: forecast.hourly.precipitation_probability[from + index],
  }));
}

function HourlyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload: HourlyPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p>{label}</p>
      <p>温度 {Math.round(point.temperature)}°</p>
      <p>降水概率 {point.precipitation}%</p>
    </div>
  );
}

export function HourlyChart({ forecast }: { forecast: WeatherForecast }) {
  const data = next24Hours(forecast);

  return (
    <Card>
      <CardHeader>
        <CardTitle>未来 24 小时</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={2} />
            <YAxis
              tick={{ fontSize: 12 }}
              unit={forecast.current_units.temperature_2m}
              width={48}
            />
            <Tooltip content={<HourlyTooltip />} />
            <Area
              type="monotone"
              dataKey="temperature"
              name="温度"
              stroke="#0ea5e9"
              fill="#0ea5e9"
              fillOpacity={0.2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
