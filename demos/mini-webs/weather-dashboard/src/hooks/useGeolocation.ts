import { useState } from "react";

export interface GeoCoords {
  latitude: number;
  longitude: number;
}

function locationErrorMessage(code: number) {
  if (code === 1) return "定位权限被拒绝，请在浏览器设置中允许位置访问";
  if (code === 3) return "定位超时，请稍后重试";
  return "暂时无法获取当前位置";
}

export function useGeolocation() {
  const [coords, setCoords] = useState<GeoCoords | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function locate(): Promise<GeoCoords | null> {
    if (!("geolocation" in navigator)) {
      setError("当前浏览器不支持定位");
      return Promise.resolve(null);
    }

    setLoading(true);
    setError(null);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setCoords(next);
          setLoading(false);
          resolve(next);
        },
        (err) => {
          setError(locationErrorMessage(err.code));
          setLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 }
      );
    });
  }

  return { coords, loading, error, locate };
}
