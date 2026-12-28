"use client";

import { createContext, useCallback, useContext, useEffect } from "react";
import type { ThemePreference } from "@/db/schema";

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: "light" | "dark";
  setTheme: (next: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
});

const STORAGE_KEY = "kindy_theme_pref";

/**
 * Kindy v4.0 enforces Light-Only Warm Cream (#FBF7F0) across public & app pages.
 * Keeps ThemeContext API intact so existing callers never break, while ensuring `.dark` stays stripped.
 */
export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
  initialTheme?: ThemePreference;
}) {
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, "light");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setTheme = useCallback(() => {
    document.documentElement.classList.remove("dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, "light");
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{ theme: "light", resolvedTheme: "light", setTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
