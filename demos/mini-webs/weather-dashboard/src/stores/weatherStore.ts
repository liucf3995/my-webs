import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { City, TemperatureUnit } from "@/types/weather";

interface WeatherState {
  cities: City[];
  activeCityId: string;
  compareIds: string[];
  unit: TemperatureUnit;
  addCity: (city: City) => void;
  removeCity: (id: string) => void;
  setActiveCity: (id: string) => void;
  toggleCompare: (id: string) => void;
  setUnit: (unit: TemperatureUnit) => void;
}

const BEIJING: City = {
  id: "1816670",
  name: "北京",
  country: "中国",
  admin1: "北京",
  latitude: 39.9075,
  longitude: 116.39723,
};

const SHANGHAI: City = {
  id: "1796236",
  name: "上海",
  country: "中国",
  admin1: "上海",
  latitude: 31.22222,
  longitude: 121.45806,
};

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set) => ({
      cities: [BEIJING, SHANGHAI],
      activeCityId: BEIJING.id,
      compareIds: [BEIJING.id, SHANGHAI.id],
      unit: "celsius",

      addCity: (city) =>
        set((state) => {
          const exists = state.cities.some((item) => item.id === city.id);
          return {
            cities: exists
              ? state.cities.map((item) => (item.id === city.id ? city : item))
              : [...state.cities, city],
            activeCityId: city.id,
          };
        }),

      removeCity: (id) =>
        set((state) => {
          const cities = state.cities.filter((item) => item.id !== id);
          const compareIds = state.compareIds.filter((item) => item !== id);
          const activeCityId =
            state.activeCityId === id ? (cities[0]?.id ?? "") : state.activeCityId;
          return { cities, compareIds, activeCityId };
        }),

      setActiveCity: (id) => set({ activeCityId: id }),

      toggleCompare: (id) =>
        set((state) => ({
          compareIds: state.compareIds.includes(id)
            ? state.compareIds.filter((item) => item !== id)
            : [...state.compareIds, id],
        })),

      setUnit: (unit) => set({ unit }),
    }),
    { name: "weather-dashboard-store" }
  )
);
