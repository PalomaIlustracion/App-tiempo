import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppThemeMode } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { settingsService } from "@/services/settings.service";

interface ThemeContextValue {
  theme: AppThemeMode;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: AppThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const STORAGE_KEY = "timeflow-theme";

function getSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState<AppThemeMode>(
    () => (localStorage.getItem(STORAGE_KEY) as AppThemeMode) || "dark"
  );
  const resolvedTheme = theme === "system" ? getSystemTheme() : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  useEffect(() => {
    if (!user) return;
    settingsService.get(user.id).then((settings) => {
      if (settings?.theme) setThemeState(settings.theme);
    });
  }, [user]);

  function setTheme(next: AppThemeMode) {
    setThemeState(next);
    localStorage.setItem(STORAGE_KEY, next);
    if (user) settingsService.updateTheme(user.id, next).catch(() => {});
  }

  return <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme debe usarse dentro de ThemeProvider");
  return ctx;
}
