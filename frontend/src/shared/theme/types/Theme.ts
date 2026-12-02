export type Theme = "Light" | "Dark";

export interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}
