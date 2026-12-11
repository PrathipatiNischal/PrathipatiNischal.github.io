import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One observer for the whole site: anything with data-reveal fades up once as it enters.
export function RevealObserver() {
  const loc = useLocation();
  useEffect(() => {
    const els = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal='in'])");
    if (reduced() || typeof IntersectionObserver === "undefined") {
      els().forEach((e) => (e.dataset.reveal = "in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            (en.target as HTMLElement).dataset.reveal = "in";
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const scan = () => els().forEach((e) => io.observe(e));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [loc.pathname]);
  return null;
}

// Counts the numbers inside a figure such as "22% → 4%" or "~US$15,000" up from zero once visible.
export function CountUp({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  useEffect(() => {
    setShown(text);
    const el = ref.current;
    if (!el || reduced() || typeof IntersectionObserver === "undefined") return;
    const parts = text.split(/(\d[\d,]*\.?\d*)/);
    if (parts.length < 2) return;
    let raf = 0;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1100;
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 4);
        setShown(
          parts
            .map((p, i) => {
              if (i % 2 === 0) return p;
              const dec = (p.split(".")[1] || "").length;
              const n = parseFloat(p.replace(/,/g, "")) * e;
              const s = n.toFixed(dec);
              return p.includes(",") ? Number(s).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s;
            })
            .join(""),
        );
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      setShown(parts.map((p, i) => (i % 2 ? p.replace(/\d/g, "0") : p)).join(""));
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text]);
  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

// Pointer-driven tilt and spotlight for cards.
export function tiltHandlers() {
  if (reduced()) return {};
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${x * 100}%`);
      el.style.setProperty("--my", `${y * 100}%`);
      el.style.setProperty("--rx", `${(0.5 - y) * 5}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    },
  };
}

// Run a state change inside a view transition when the browser supports it.
export function withTransition(fn: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduced()) doc.startViewTransition(fn);
  else fn();
}
