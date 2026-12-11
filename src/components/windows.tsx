// Case studies in movable glass windows (wide screens with a mouse only).
// Every case still has its own page; a window is a faster way to compare several.
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";

import { CloseIcon, MaximiseIcon, MinimiseIcon } from "@/components/icons";
import { caseBySlug } from "@/data/cases";

// The window's contents (article, charts, figures) load on first use, keeping them out of the main bundle.
const CaseWindowBody = lazy(() => import("@/components/case-window-body"));

type Rect = { x: number; y: number; w: number; h: number };
export type Win = {
  id: string;
  slug: string;
  rect: Rect;
  z: number;
  minimised: boolean;
  maximised: boolean;
  origin?: { x: number; y: number };
  opener?: HTMLElement | null;
};

type Api = {
  wins: Win[];
  canWindow: boolean;
  focusedId: string | null;
  openCase: (slug: string, from?: HTMLElement | null, returnTo?: HTMLElement | null) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  minimise: (id: string) => void;
  restore: (id: string) => void;
};

const Ctx = createContext<Api>({
  wins: [],
  canWindow: false,
  focusedId: null,
  openCase: () => {},
  close: () => {},
  focus: () => {},
  minimise: () => {},
  restore: () => {},
});
export const useWindows = () => useContext(Ctx);

const QUERY = "(min-width: 1024px) and (pointer: fine)";
const MAX = 5;

function useMedia(q: string) {
  const [on, setOn] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const f = () => setOn(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [q]);
  return on;
}

const clampRect = (r: Rect): Rect => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(Math.max(r.w, 416), vw - 16);
  const h = Math.min(Math.max(r.h, 288), vh - 16);
  return {
    w,
    h,
    x: Math.min(Math.max(r.x, 8 - w + 120), vw - 120),
    y: Math.min(Math.max(r.y, 8), vh - 56),
  };
};

export function WindowProvider({ children }: { children: ReactNode }) {
  const canWindow = useMedia(QUERY);
  const [wins, setWins] = useState<Win[]>([]);
  const zTop = useRef(1);

  const top = (list: Win[]) => {
    const vis = list.filter((w) => !w.minimised);
    return vis.length ? vis.reduce((a, b) => (a.z > b.z ? a : b)).id : null;
  };

  const openCase = useCallback((slug: string, from?: HTMLElement | null, returnTo?: HTMLElement | null) => {
    setWins((list) => {
      const existing = list.find((w) => w.slug === slug);
      if (existing) {
        return list.map((w) => (w.id === existing.id ? { ...w, minimised: false, z: ++zTop.current, opener: returnTo ?? from ?? w.opener } : w));
      }
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const n = list.length;
      const w = Math.min(46 * 16, vw * 0.56);
      const h = Math.min(vh * 0.78, 52 * 16);
      const rect = clampRect({ x: vw / 2 - w / 2 + n * 28 - 40, y: Math.max(72, vh * 0.1) + n * 28, w, h });
      const b = from?.getBoundingClientRect();
      const origin = b ? { x: b.left + b.width / 2 - rect.x, y: b.top + b.height / 2 - rect.y } : undefined;
      const next: Win = { id: `${slug}-${Date.now()}`, slug, rect, z: ++zTop.current, minimised: false, maximised: false, origin, opener: returnTo ?? from ?? null };
      const trimmed = list.length >= MAX ? list.slice(1) : list;
      return [...trimmed, next];
    });
  }, []);

  const close = useCallback((id: string) => {
    setWins((list) => {
      const w = list.find((x) => x.id === id);
      queueMicrotask(() => w?.opener?.isConnected && w.opener.focus({ preventScroll: true }));
      return list.filter((x) => x.id !== id);
    });
  }, []);
  const focus = useCallback((id: string) => {
    setWins((list) => (top(list) === id ? list : list.map((w) => (w.id === id ? { ...w, z: ++zTop.current } : w))));
  }, []);
  const minimise = useCallback((id: string) => setWins((list) => list.map((w) => (w.id === id ? { ...w, minimised: true } : w))), []);
  const restore = useCallback(
    (id: string) => setWins((list) => list.map((w) => (w.id === id ? { ...w, minimised: false, z: ++zTop.current } : w))),
    [],
  );
  const update = useCallback((id: string, patch: Partial<Win>) => setWins((list) => list.map((w) => (w.id === id ? { ...w, ...patch } : w))), []);

  // Windows only make sense on a wide screen: close them if the screen narrows.
  useEffect(() => {
    if (!canWindow) setWins([]);
  }, [canWindow]);

  const focusedId = top(wins);
  const api = useMemo(() => ({ wins, canWindow, focusedId, openCase, close, focus, minimise, restore }), [wins, canWindow, focusedId, openCase, close, focus, minimise, restore]);

  return (
    <Ctx.Provider value={api}>
      {children}
      {wins.length > 0 && (
        <div className="win-layer">
          {wins.map((w) => (
            <CaseWindow key={w.id} win={w} focused={w.id === focusedId} update={update} />
          ))}
        </div>
      )}
    </Ctx.Provider>
  );
}

function CaseWindow({ win, focused, update }: { win: Win; focused: boolean; update: (id: string, p: Partial<Win>) => void }) {
  const { close, focus, minimise } = useWindows();
  const c = caseBySlug(win.slug);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = `win-title-${win.id}`;

  useEffect(() => {
    if (!win.minimised) ref.current?.focus({ preventScroll: true });
  }, [win.minimised]);

  // Keep windows on screen when the browser is resized.
  useEffect(() => {
    const on = () => update(win.id, { rect: clampRect(win.rect) });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, [win.id, win.rect, update]);

  const drag = (mode: "move" | "size") => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button, a")) return;
    if (win.maximised) return;
    e.preventDefault();
    focus(win.id);
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const start = { px: e.clientX, py: e.clientY, ...win.rect };
    const box = ref.current!;
    let last = win.rect;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.px;
      const dy = ev.clientY - start.py;
      last = clampRect(
        mode === "move" ? { ...start, x: start.x + dx, y: start.y + dy } : { ...start, w: start.w + dx, h: start.h + dy },
      );
      box.style.left = `${last.x}px`;
      box.style.top = `${last.y}px`;
      box.style.width = `${last.w}px`;
      box.style.height = `${last.h}px`;
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      update(win.id, { rect: last });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close(win.id);
    }
  };

  if (!c) return null;
  const r = win.maximised
    ? { x: 12, y: 12, w: window.innerWidth - 24, h: window.innerHeight - 24 - 88 }
    : win.rect;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      tabIndex={-1}
      hidden={win.minimised}
      data-focused={focused}
      onPointerDownCapture={() => focus(win.id)}
      onKeyDown={onKey}
      className="win win-in glass glass-strong outline-none"
      style={{
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        zIndex: win.z,
        transformOrigin: win.origin ? `${win.origin.x}px ${win.origin.y}px` : "50% 30%",
      }}
    >
      <div className="win-bar" onPointerDown={drag("move")} onDoubleClick={() => update(win.id, { maximised: !win.maximised })}>
        <div className="flex items-center gap-2">
          <button type="button" className="win-btn bg-redline" onClick={() => close(win.id)} aria-label={`Close ${c.short}`}>
            <CloseIcon />
          </button>
          <button type="button" className="win-btn bg-[#e9b949]" onClick={() => minimise(win.id)} aria-label={`Minimise ${c.short} to the dock`}>
            <MinimiseIcon />
          </button>
          <button
            type="button"
            className="win-btn bg-datum"
            onClick={() => update(win.id, { maximised: !win.maximised })}
            aria-label={win.maximised ? `Restore ${c.short}` : `Enlarge ${c.short}`}
          >
            <MaximiseIcon />
          </button>
        </div>
        <span id={titleId} className="min-w-0 flex-1 truncate text-center text-[0.9rem] font-[640] [font-stretch:96%]">
          {c.short}
        </span>
        <Link to={`/work/${c.slug}`} viewTransition onClick={() => close(win.id)} className="t-label shrink-0 rounded-full px-2.5 py-1 text-ink hover:bg-sheet-2">
          Open page
        </Link>
      </div>

      <div className="win-body">
        <Suspense fallback={<p className="t-label px-6 py-5">Loading…</p>}>
          <CaseWindowBody slug={win.slug} />
        </Suspense>
      </div>
      {!win.maximised && <div className="win-grip" onPointerDown={drag("size")} aria-hidden="true" />}
    </div>
  );
}
