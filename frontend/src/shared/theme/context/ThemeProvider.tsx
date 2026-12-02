import { useLayoutEffect, useState, type ReactNode } from "react";
import type { Theme } from "../types/Theme";
import { ThemeContext } from "./ThemeContext";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    window.localStorage.getItem("posTheme") === "Dark" ? "Dark" : "Light",
  );

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "Dark");
    window.localStorage.setItem("posTheme", theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((currentTheme) => (currentTheme === "Dark" ? "Light" : "Dark"));

  return (
    <ThemeContext value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext>
  );
}