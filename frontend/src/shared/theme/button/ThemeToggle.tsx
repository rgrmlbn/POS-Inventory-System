import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../hooks/useTheme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      aria-label={`Switch to ${theme === "Light" ? "dark" : "light"} mode`}
      onClick={toggleTheme}
      className="fixed right-3 top-3 z-50 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface p-0 text-sm font-medium text-foreground shadow-sm transition duration-150 ease-in-out hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:right-4 sm:top-4 sm:h-auto sm:w-auto sm:gap-2 sm:px-3 sm:py-2"
    >
      {theme === "Dark" ? (
        <FiSun aria-hidden="true" className="h-5 w-5 shrink-0" />
      ) : (
        <FiMoon aria-hidden="true" className="h-5 w-5 shrink-0" />
      )}
      <span className="hidden whitespace-nowrap sm:inline">
        {theme === "Light" ? "Dark" : "Light"} Mode
      </span>
    </button>
  );
}
