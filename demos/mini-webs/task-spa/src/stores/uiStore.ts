import { create } from "zustand";
import type { TaskStatusFilter } from "@/types";

type Theme = "light" | "dark";
export const THEME_STORAGE_KEY = "theme";

function readTheme(): Theme {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === null) return "light";
    return JSON.parse(raw) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

interface UiState {
  sidebarOpen: boolean;
  status: TaskStatusFilter;
  theme: Theme;
  toggleSidebar: () => void;
  setStatus: (status: TaskStatusFilter) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  status: "all",
  theme: readTheme(),
  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setStatus: (status) => set({ status }),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
}));
