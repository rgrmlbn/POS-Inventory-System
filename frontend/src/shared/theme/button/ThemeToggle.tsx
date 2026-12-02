import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../hooks/useTheme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="fixed right-3 top-3 z-50 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface p-0 text-sm font-medium text-foreground shadow-sm transition duration-150 ease-in-out hover:bg-page focus:outline-none sm:right-4 sm:top-4 sm:h-auto sm:w-auto sm:gap-2 sm:px-3 sm:py-2"
    >
      {theme === "Dark" ? <FiSun /> : <FiMoon />}
      {theme === "Light" ? "Dark" : "Light"} Mode
    </button>
  );
}
