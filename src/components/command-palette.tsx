import * as Dialog from "@radix-ui/react-dialog";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

import { cases, disciplines } from "@/data/cases";
import { profile } from "@/data/content";
import { useTheme } from "@/lib/theme";
import { SearchIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

type Item = { id: string; group: string; title: string; hint?: string; keywords: string; run: () => void };

const Ctx = createContext<{ open: () => void }>({ open: () => {} });
export const usePalette = () => useContext(Ctx);

const BASE = import.meta.env.BASE_URL;

export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, [contenteditable=true]");
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <Palette open={isOpen} onOpenChange={setOpen} />
    </Ctx.Provider>
  );
}

function score(item: Item, q: string) {
  if (!q) return 1;
  const hay = `${item.title} ${item.keywords}`.toLowerCase();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  let s = 0;
  for (const w of words) {
    const i = hay.indexOf(w);
    if (i < 0) return 0;
    s += i === 0 ? 3 : hay[i - 1] === " " ? 2 : 1;
  }
  return s;
}

function Palette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const close = () => onOpenChange(false);
  const go = (to: string) => () => {
    close();
    navigate(to, { viewTransition: true });
  };
  const ext = (href: string) => () => {
    close();
    window.open(href, "_blank", "noopener");
  };

  const items: Item[] = useMemo(
    () => [
      { id: "p-home", group: "Pages", title: "Home", keywords: "start overview", run: go("/") },
      { id: "p-work", group: "Pages", title: "Work", hint: `${cases.length} case studies`, keywords: "projects case studies portfolio", run: go("/work") },
      { id: "p-exp", group: "Pages", title: "Experience", keywords: "jobs roles career jcb caterpillar pitti", run: go("/experience") },
      { id: "p-res", group: "Pages", title: "Research", keywords: "phd doctoral cfd interests", run: go("/research") },
      { id: "p-about", group: "Pages", title: "About", keywords: "skills education cv contact languages", run: go("/about") },
      ...cases.map((c) => ({
        id: `c-${c.slug}`,
        group: "Case studies",
        title: c.title,
        hint: c.org,
        keywords: `${c.short} ${c.org} ${c.tools.join(" ")} ${c.disciplines.map((d) => disciplines[d].label).join(" ")} ${c.scope}`,
        run: go(`/work/${c.slug}`),
      })),
      ...(Object.keys(disciplines) as (keyof typeof disciplines)[]).map((d) => ({
        id: `d-${d}`,
        group: "Browse",
        title: `All ${disciplines[d].label.toLowerCase()} work`,
        keywords: disciplines[d].short,
        run: go(`/work?d=${d}`),
      })),
      { id: "a-cv-ac", group: "Actions", title: "Download academic CV", hint: "PDF, 3 pages", keywords: "resume pdf phd", run: ext(BASE + profile.cvAcademic) },
      { id: "a-cv-in", group: "Actions", title: "Download industry CV", hint: "PDF", keywords: "resume pdf job", run: ext(BASE + profile.cvIndustry) },
      { id: "a-mail", group: "Actions", title: "Email me", hint: profile.email, keywords: "contact mail", run: () => { close(); window.location.href = `mailto:${profile.email}`; } },
      {
        id: "a-copy",
        group: "Actions",
        title: "Copy email address",
        keywords: "contact clipboard",
        run: () => {
          navigator.clipboard?.writeText(profile.email).catch(() => {});
          close();
        },
      },
      { id: "a-li", group: "Actions", title: "Open LinkedIn", keywords: "profile social", run: ext(profile.linkedin) },
      { id: "a-gh", group: "Actions", title: "Open GitHub", keywords: "code repositories", run: ext(profile.github) },
      {
        id: "a-theme",
        group: "Actions",
        title: theme === "drafting" ? "Switch to blueprint (dark)" : "Switch to drafting film (light)",
        keywords: "theme dark light mode",
        run: () => {
          toggle();
          close();
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme],
  );

  const results = useMemo(() => {
    const scored = items.map((it) => ({ it, s: score(it, q) })).filter((x) => x.s > 0);
    if (q) scored.sort((a, b) => b.s - a.s);
    return scored.map((x) => x.it);
  }, [items, q]);

  useEffect(() => setActive(0), [q, open]);
  useEffect(() => {
    if (!open) setQ("");
  }, [open]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[active]?.run();
    }
  };

  let lastGroup = "";
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-fade-in fixed inset-0 z-50 bg-ink/30 backdrop-blur-[2px]" />
        <Dialog.Content
          onKeyDown={onKeyDown}
          className="anim-pop-in fixed left-1/2 top-[12vh] z-50 w-[min(40rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-[4px] border border-rule-strong bg-sheet text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.35)]"
        >
          <Dialog.Title className="sr-only">Search the site</Dialog.Title>
          <Dialog.Description className="sr-only">Type to filter pages, case studies and actions. Use the arrow keys and Enter.</Dialog.Description>
          <div className="flex items-center gap-3 border-b border-rule px-4">
            <SearchIcon className="text-graphite" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search projects, tools, pages"
              aria-label="Search"
              aria-controls="palette-list"
              aria-activedescendant={results[active] ? `pal-${results[active].id}` : undefined}
              className="h-14 w-full bg-transparent text-[1.05rem] outline-none placeholder:text-graphite"
            />
            <kbd className="t-label hidden rounded-[3px] border border-rule px-1.5 py-0.5 sm:block">Esc</kbd>
          </div>
          <ul id="palette-list" ref={listRef} role="listbox" aria-label="Results" className="max-h-[min(26rem,60vh)] overflow-y-auto p-2">
            {results.length === 0 && (
              <li className="px-3 py-8 text-center text-graphite">
                Nothing matches “{q}”. Try a tool such as ANSYS, or a company such as Caterpillar.
              </li>
            )}
            {results.map((it, i) => {
              const header = it.group !== lastGroup && !q ? it.group : null;
              lastGroup = it.group;
              return (
                <li key={it.id} role="presentation">
                  {header && <div className="t-label px-3 pb-1 pt-3">{header}</div>}
                  <div
                    id={`pal-${it.id}`}
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    onMouseMove={() => setActive(i)}
                    onClick={it.run}
                    className={cn(
                      "flex cursor-pointer items-baseline justify-between gap-4 rounded-[3px] px-3 py-2.5",
                      i === active && "bg-sheet-2",
                    )}
                  >
                    <span className={cn("leading-snug", i === active && "text-redline")}>{it.title}</span>
                    {it.hint && <span className="t-label shrink-0 truncate">{it.hint}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
