// The site's main navigation: a floating glass dock. Tiles grow as the pointer passes over them.
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";

import { AboutIcon, ExperienceIcon, HomeIcon, ResearchIcon, WindowIcon, WorkIcon } from "@/components/icons";
import { useWindows } from "@/components/windows";
import { caseBySlug } from "@/data/cases";

const NAV = [
  { to: "/", label: "Home", Icon: HomeIcon },
  { to: "/work", label: "Work", Icon: WorkIcon },
  { to: "/experience", label: "Experience", Icon: ExperienceIcon },
  { to: "/research", label: "Research", Icon: ResearchIcon },
  { to: "/about", label: "About", Icon: AboutIcon },
];

const MAG = 1.55; // largest tile scale
const REACH = 150; // px over which a tile responds to the pointer

export function Dock() {
  const row = useRef<HTMLDivElement>(null);
  const { wins, restore, focus, focusedId } = useWindows();
  const loc = useLocation();
  const [hidden, setHidden] = useState(false);

  // Magnify: each tile scales with a smooth bump centred on the pointer.
  const canMagnify = () =>
    window.matchMedia("(pointer: fine) and (min-width: 768px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !canMagnify()) return;
    row.current?.querySelectorAll<HTMLElement>(".dock-item").forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      const k = d >= REACH ? 0 : Math.cos((d / REACH) * (Math.PI / 2)) ** 2;
      el.style.setProperty("--s", String(1 + (MAG - 1) * k));
    });
  };
  const onLeave = () => row.current?.querySelectorAll<HTMLElement>(".dock-item").forEach((el) => el.style.setProperty("--s", "1"));

  // Step aside while the footer is on screen, so it never covers the footer links.
  useEffect(() => {
    const foot = document.querySelector("footer");
    if (!foot || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([en]) => setHidden(en.isIntersecting && en.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] });
    io.observe(foot);
    return () => io.disconnect();
  }, [loc.pathname]);

  const minimised = wins.filter((w) => w.minimised);
  const openWins = wins.filter((w) => !w.minimised);

  return (
    <nav aria-label="Main" className="dock" data-hidden={hidden}>
      <div ref={row} className="dock-row glass" onPointerMove={onMove} onPointerLeave={onLeave}>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} viewTransition className="dock-item" aria-label={label}>
            <span className="dock-tip glass glass-strong">{label}</span>
            <span className="dock-tile">
              <Icon />
            </span>
            <span className="dock-dot" />
          </NavLink>
        ))}

        {(minimised.length > 0 || openWins.length > 0) && <span className="dock-sep hidden md:block" aria-hidden="true" />}
        {[...openWins, ...minimised].map((w) => {
          const c = caseBySlug(w.slug);
          if (!c) return null;
          return (
            <button
              key={w.id}
              type="button"
              className="dock-item hidden md:flex"
              data-open="true"
              aria-label={w.minimised ? `Restore window: ${c.short}` : `Bring window forward: ${c.short}`}
              aria-pressed={w.id === focusedId}
              onClick={() => (w.minimised ? restore(w.id) : focus(w.id))}
            >
              <span className="dock-tip glass glass-strong">{c.short}</span>
              <span className="dock-tile" style={w.minimised ? { opacity: 0.7 } : undefined}>
                <WindowIcon />
              </span>
              <span className="dock-dot" />
            </button>
          );
        })}

      </div>
    </nav>
  );
}
