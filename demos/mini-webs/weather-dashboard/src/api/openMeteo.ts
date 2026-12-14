import type {
  GeocodingResponse,
  GeocodingResult,
  TemperatureUnit,
  WeatherForecast,
} from "@/types/weather";

const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";

const WMO_WEATHER_LABELS: Record<number, string> = {
  0: "晴朗",
  1: "大部晴朗",
  2: "局部多云",
  3: "阴天",
  45: "雾",
  48: "冻雾",
  51: "毛毛雨",
  53: "中度毛毛雨",
  55: "浓毛毛雨",
  56: "冻毛毛雨",
  57: "强冻毛毛雨",
  61: "小雨",
  63: "中雨",
  65: "大雨",
  66: "小冻雨",
  67: "大冻雨",
  71: "小雪",
  73: "中雪",
  75: "大雪",
  77: "雪粒",
  80: "小阵雨",
  81: "中阵雨",
  82: "强阵雨",
  85: "小阵雪",
  86: "大阵雪",
  95: "雷阵雨",
  96: "雷阵雨伴小冰雹",
  99: "雷阵雨伴大冰雹",
};

export function getWeatherLabel(code: number): string {
  return WMO_WEATHER_LABELS[code] ?? `未知天气 (${code})`;
}

export async function searchCities(name: string): Promise<GeocodingResult[]> {
  const trimmed = name.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: "5",
    language: "zh",
    format: "json",
  });

  const res = await fetch(`${GEOCODING_BASE}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`城市搜索失败 (${res.status})`);
  }

  const data: GeocodingResponse = await res.json();
  return data.results ?? [];
}

export async function getWeather(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit = "celsius"
): Promise<WeatherForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    temperature_unit: unit,
    timezone: "auto",
  });

  const res = await fetch(`${FORECAST_BASE}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`获取天气失败 (${res.status})`);
  }

  return res.json();
}
