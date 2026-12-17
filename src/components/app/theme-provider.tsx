import { useEffect, type ReactNode } from "react";

/**
 * The console uses one fixed palette (white + violet accents).
 * The provider only locks the light color scheme on the root element.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.style.colorScheme = "light";
    localStorage.removeItem("incident_console_theme");
  }, []);

  return <>{children}</>;
}
