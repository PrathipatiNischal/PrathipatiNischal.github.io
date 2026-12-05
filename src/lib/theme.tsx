import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "drafting" | "blueprint";
const KEY = "np-theme";

function readStored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "drafting" || v === "blueprint" ? v : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "blueprint"
    : "drafting";
}

const Ctx = createContext<{ theme: Theme; toggle: () => void }>({ theme: "drafting", toggle: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => readStored() ?? systemTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", theme === "blueprint" ? "#0d2a4a" : "#e9edf0");
  }, [theme]);

  useEffect(() => {
    if (readStored()) return;
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onChange = () => setTheme(systemTheme());
    mq?.addEventListener?.("change", onChange);
    return () => mq?.removeEventListener?.("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === "drafting" ? "blueprint" : "drafting";
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* storage unavailable: keep the choice for this visit only */
      }
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        doc.startViewTransition(() => {
          document.documentElement.dataset.theme = next;
        });
      }
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
