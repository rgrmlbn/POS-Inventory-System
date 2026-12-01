import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <button
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === "dark"}
      className="fixed right-3 top-3 z-50 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface p-0 text-sm font-medium text-foreground shadow-sm transition hover:bg-page focus:outline-none focus:ring-4 focus:ring-brand/25 sm:right-4 sm:top-4 sm:h-auto sm:w-auto sm:gap-2 sm:px-3 sm:py-2"
      onClick={toggleTheme}
      type="button"
    >
      {theme === "dark" ? (
        <>
          <FiSun aria-hidden="true" className="h-4 w-4" />
          <span className="hidden sm:inline">Light mode</span>
        </>
      ) : (
        <>
          <FiMoon aria-hidden="true" className="h-4 w-4" />
          <span className="hidden sm:inline">Dark mode</span>
        </>
      )}
    </button>
  );
}
