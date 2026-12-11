import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";

import { usePalette } from "@/components/command-palette";
import { BlueprintIcon, CloseIcon, MenuIcon, SearchIcon, SetSquareIcon } from "@/components/icons";
import { cases, disciplines, type Discipline } from "@/data/cases";
import { profile, status } from "@/data/content";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/work", label: "Work" },
  { to: "/experience", label: "Experience" },
  { to: "/research", label: "Research" },
  { to: "/about", label: "About" },
];

const BASE = import.meta.env.BASE_URL;

function ThemeButton({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const next = theme === "drafting" ? "blueprint (dark)" : "drafting film (light)";
  return (
    <button
      type="button"
      onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
      className={cn("grid size-10 place-items-center rounded-full transition-[background-color,transform] duration-300 hover:rotate-[-12deg] hover:bg-sheet-2 active:scale-90", className)}
      aria-label={`Switch to ${next}`}
      title={`Switch to ${next}`}
    >
      {theme === "drafting" ? <BlueprintIcon /> : <SetSquareIcon />}
    </button>
  );
}

export function Header() {
  const { open } = usePalette();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const loc = useLocation();

  // Tuck the header away while scrolling down; bring it back on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 180);
        last = y;
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--hdr", hidden ? "0px" : "var(--header-h)");
  }, [hidden]);
  useEffect(() => setHidden(false), [loc.pathname]);

  // Sliding pill behind the main navigation: sits under the active link, follows the pointer.
  const navRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number; on: boolean }>({ x: 0, w: 0, on: false });
  const placePill = useCallback((el?: HTMLElement | null) => {
    const nav = navRef.current;
    const target = el ?? nav?.querySelector<HTMLElement>("a[aria-current='page']");
    if (!nav || !target) return setPill((p) => ({ ...p, on: false }));
    setPill({ x: target.offsetLeft, w: target.offsetWidth, on: true });
  }, []);
  useLayoutEffect(() => placePill(), [loc.pathname, placePill]);
  useEffect(() => setMenu(false), [loc.pathname, loc.search]);

  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <>
      <div className="border-b border-rule bg-sheet">
        <p className="wrap flex min-h-9 items-center justify-center gap-2 py-1.5 text-center text-[0.84rem] leading-snug text-graphite">
          <span>{status.items[0].text}</span>
          <Link to="/experience" viewTransition className="link hidden whitespace-nowrap text-ink sm:inline">
            See experience
          </Link>
        </p>
      </div>
      <header
        className={cn(
          "sticky top-0 z-40 h-[var(--header-h)] border-b bg-film/80 backdrop-blur-xl backdrop-saturate-150 transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled ? "border-rule shadow-[0_8px_24px_-18px_rgb(0_0_0/0.35)]" : "border-transparent",
          hidden && !menu && "-translate-y-full",
        )}
      >
        <div className="wrap flex h-full items-center gap-4">
          <Link to="/" viewTransition className="group mr-auto flex items-center gap-3" aria-label={`${profile.name}, home`}>
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-[3px] border-[1.5px] border-ink text-[0.82rem] font-[760] [font-stretch:120%] transition-colors group-hover:border-redline group-hover:text-redline"
            >
              {profile.initials}
            </span>
            <span className="whitespace-nowrap text-[0.95rem] font-[680] [font-stretch:100%] xs:[font-stretch:108%] tracking-[-0.01em] sm:text-[1.02rem] sm:[font-stretch:112%]">{profile.name}</span>
          </Link>

          <nav ref={navRef} aria-label="Main" className="relative hidden items-center gap-1 md:flex" onPointerLeave={() => placePill()}>
            <span
              aria-hidden="true"
              className="absolute top-1/2 h-9 -translate-y-1/2 rounded-full bg-sheet-2 transition-[left,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ left: pill.x, width: pill.w, opacity: pill.on ? 1 : 0 }}
            />
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                viewTransition
                onPointerEnter={(e) => placePill(e.currentTarget)}
                onFocus={(e) => placePill(e.currentTarget)}
                className={({ isActive }) =>
                  cn("relative z-[1] rounded-full px-3.5 py-2 text-[0.96rem] font-[560] transition-colors duration-300", isActive && "text-datum")
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={open}
            className="hidden h-10 items-center gap-2.5 rounded-full border border-rule-strong pl-3.5 pr-2 text-[0.92rem] text-graphite transition-colors hover:border-ink hover:text-ink lg:flex"
          >
            <SearchIcon className="size-[18px]" />
            <span>Search</span>
            <kbd className="t-label rounded-[3px] border border-rule px-1.5 py-0.5">{isMac ? "⌘K" : "Ctrl K"}</kbd>
          </button>
          <button
            type="button"
            onClick={open}
            className="grid size-10 place-items-center rounded-full hover:bg-sheet-2 lg:hidden"
            aria-label="Search"
          >
            <SearchIcon />
          </button>
          <ThemeButton />
          <a
            href={BASE + profile.cvAcademic}
            className="btn btn-ink hidden h-10 px-4 text-[0.92rem] sm:inline-flex"
            target="_blank"
            rel="noopener"
          >
            CV
          </a>

          <Dialog.Root open={menu} onOpenChange={setMenu}>
            <Dialog.Trigger asChild>
              <button type="button" className="grid size-10 place-items-center rounded-full hover:bg-sheet-2 md:hidden" aria-label="Open menu">
                <MenuIcon />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content className="anim-menu-in fixed inset-0 z-50 flex flex-col overflow-y-auto bg-film text-ink">
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
                <div className="wrap flex h-[var(--header-h)] shrink-0 items-center justify-between">
                  <span className="text-[1.02rem] font-[680] [font-stretch:112%]">{profile.name}</span>
                  <Dialog.Close className="grid size-10 place-items-center rounded-full hover:bg-sheet-2" aria-label="Close menu">
                    <CloseIcon />
                  </Dialog.Close>
                </div>
                <nav aria-label="Main" className="wrap flex flex-col border-t border-rule">
                  {[{ to: "/", label: "Home" }, ...NAV].map((n) => (
                    <NavLink
                      key={n.to}
                      to={n.to}
                      end={n.to === "/"}
                      viewTransition
                      className={({ isActive }) =>
                        cn(
                          "flex items-baseline justify-between border-b border-rule py-4 text-[1.9rem] font-[720] [font-stretch:118%] tracking-[-0.02em]",
                          isActive && "text-datum",
                        )
                      }
                    >
                      {n.label}
                      {n.to === "/work" && <span className="t-label">{cases.length} case studies</span>}
                    </NavLink>
                  ))}
                </nav>
                <div className="wrap mt-6 flex flex-wrap gap-2">
                  {(Object.keys(disciplines) as Discipline[]).map((d) => (
                    <Link key={d} to={`/work?d=${d}`} viewTransition className="chip">
                      {disciplines[d].label}
                    </Link>
                  ))}
                </div>
                <div className="wrap mt-auto flex flex-col gap-3 py-8">
                  <a href={BASE + profile.cvAcademic} className="btn btn-ink" target="_blank" rel="noopener">
                    Download academic CV
                  </a>
                  <a href={`mailto:${profile.email}`} className="btn btn-line">
                    Email {profile.email}
                  </a>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink bg-sheet">
      <div className="wrap grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="t-h2 max-w-[18ch]">Write to me about a role, a project or doctoral research.</p>
          <a href={`mailto:${profile.email}`} className="link mt-5 inline-block text-[1.15rem] font-[600]">
            {profile.email}
          </a>
          <p className="mt-2 text-graphite">{profile.location}</p>
        </div>
        <div>
          <h2 className="t-label mb-3">Site</h2>
          <ul className="space-y-2">
            {[{ to: "/", label: "Home" }, ...NAV].map((n) => (
              <li key={n.to}>
                <Link to={n.to} viewTransition className="link">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="t-label mb-3">Work by discipline</h2>
          <ul className="space-y-2">
            {(Object.keys(disciplines) as Discipline[]).map((d) => (
              <li key={d}>
                <Link to={`/work?d=${d}`} viewTransition className="link">
                  {disciplines[d].label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="t-label mb-3">Elsewhere</h2>
          <ul className="space-y-2">
            <li>
              <a className="link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a className="link" href={BASE + profile.cvAcademic} target="_blank" rel="noopener">
                Academic CV (PDF)
              </a>
            </li>
            <li>
              <a className="link" href={BASE + profile.cvIndustry} target="_blank" rel="noopener">
                Industry CV (PDF)
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-rule">
        <div className="wrap flex flex-col gap-2 py-5 text-[0.85rem] text-graphite sm:flex-row sm:justify-between">
          <span>© 2026 {profile.name}. Every figure on this site states whether it was tested, reported, simulated or calculated.</span>
          <span>
            Typeface: Archivo. Built with React and Vite; started from the{" "}
            <a className="link" href="https://github.com/pm25/showlit" target="_blank" rel="noopener noreferrer">
              Showlit
            </a>{" "}
            template (MIT).
          </span>
        </div>
      </div>
    </footer>
  );
}
