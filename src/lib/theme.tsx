import { flushSync } from "react-dom";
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

const Ctx = createContext<{ theme: Theme; toggle: (origin?: { x: number; y: number }) => void }>({ theme: "drafting", toggle: () => {} });

const flushApply = (fn: () => void) => flushSync(fn);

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

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const next: Theme = document.documentElement.dataset.theme === "blueprint" ? "drafting" : "blueprint";
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: keep the choice for this visit only */
    }
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    const apply = () => {
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const x = origin?.x ?? window.innerWidth - 60;
    const y = origin?.y ?? 40;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.documentElement.classList.add("theme-vt");
    const vt = doc.startViewTransition(() => flushApply(apply));
    vt.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    vt.finished.finally(() => document.documentElement.classList.remove("theme-vt"));
  }, []);

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
