import { useCallback, useEffect, useMemo, useState } from "react";
import { applyTheme, getInitialTheme } from "../lib/theme";
import type { ThemeMode, ThemeProviderProps } from "../types/theme";
import { ThemeContext } from "./theme";

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme: setThemeState, toggleTheme }),
    [theme, toggleTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
