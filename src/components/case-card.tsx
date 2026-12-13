import * as Dialog from "@radix-ui/react-dialog";
import { useRef, useState } from "react";
import { Link } from "react-router";

import { EvidenceMark, EvidenceTag } from "@/components/evidence";
import { Gallery } from "@/components/gallery";
import { CloseIcon, ExpandIcon } from "@/components/icons";
import { coverFit, Picture, PhotoCredit } from "@/components/picture";
import { Schematic } from "@/components/schematic";
import { useWindows } from "@/components/windows";
import { disciplines, type CaseStudy } from "@/data/cases";
import { results } from "@/data/content";
import { tiltHandlers } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function CaseCard({ c, large = false, className, index = 0 }: { c: CaseStudy; large?: boolean; className?: string; index?: number }) {
  const [quick, setQuick] = useState(false);
  const { canWindow, openCase } = useWindows();
  const media = useRef<HTMLDivElement>(null);
  // On a wide screen with a mouse, a plain click opens the case in a window; modified clicks still navigate.
  const openWindow = (e: React.MouseEvent) => {
    if (!canWindow || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const t = e.currentTarget as HTMLElement;
    // Return focus to the title link when the window closes (the cover link is not in the tab order).
    openCase(c.slug, media.current, t.tabIndex === -1 ? t.closest("article")?.querySelector<HTMLElement>("h3 a") : t);
  };
  return (
    <article
      className={cn("card group relative flex flex-col", className)}
      data-reveal
      style={{ ["--i" as string]: index % 6, viewTransitionName: `card-${c.slug}` }}
    >
      <div ref={media} className="card-media relative overflow-hidden rounded-[6px] border border-rule bg-sheet" {...tiltHandlers()}>
        <Link
          to={`/work/${c.slug}`}
          viewTransition
          className="block overflow-hidden"
          aria-label={c.title}
          tabIndex={-1}
          onClick={openWindow}
        >
          {c.photo ? (
            <div className={cn("overflow-hidden", large ? "aspect-[4/3] lg:aspect-[16/11]" : "aspect-[4/3]")} style={{ viewTransitionName: `cover-${c.slug}` }}>
              <Picture
                src={c.photo.src}
                urls={c.photo.urls}
                alt=""
                sizes={large ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 480px) 50vw, 100vw"}
                className={cn("h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]", coverFit(c.photo))}
              />
            </div>
          ) : (
            <div
              className={cn("grid place-items-center p-[7%]", large ? "aspect-[4/3] lg:aspect-[16/11]" : "aspect-[4/3]")}
              style={{ viewTransitionName: `cover-${c.slug}` }}
            >
              <Schematic id={c.cover} quiet className="w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
            <span className="card-badge glass glass-strong rounded-[10px] px-2.5 py-1.5">
              <span className={cn("t-figure block text-redline", large ? "text-[2rem]" : "text-[1.45rem]")}>{c.headline.figure}</span>
              <span className="t-label mt-1 flex items-center gap-1.5 text-ink">
                <EvidenceMark type={c.headline.evidence} />
                {c.headline.label}
              </span>
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={(e) => (canWindow ? openCase(c.slug, e.currentTarget) : setQuick(true))}
          className="glass glass-strong absolute right-3 top-3 z-10 flex h-9 items-center gap-2 rounded-full px-3 text-[0.85rem] font-[600] transition hover:text-datum sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          aria-label={canWindow ? `Open in a window: ${c.title}` : `Quick view: ${c.title}`}
        >
          <ExpandIcon className="size-4" />
          <span className="hidden sm:inline">{canWindow ? "Open in window" : "Quick view"}</span>
        </button>
        <span className="t-label pointer-events-none absolute left-3 top-3 z-10 rounded-[3px] bg-film/90 px-2 py-1 text-ink backdrop-blur-sm">{c.scope}</span>
        {(c.photo?.credit || c.photo?.tag) && (
          <span className="t-label pointer-events-none absolute left-3 top-11 z-10 rounded-[3px] bg-film/85 px-2 py-0.5 text-[0.72rem] text-graphite backdrop-blur-sm">
            {c.photo.tag ?? "Representative photo"}
          </span>
        )}
      </div>
      <div className="mt-3.5 flex flex-col gap-1">
        <p className="t-label">
          {c.org}, {c.period}
        </p>
        <h3 className={cn("font-[660] leading-snug tracking-[-0.005em] [font-stretch:104%]", large ? "text-[1.4rem] lg:text-[1.6rem]" : "text-[1.12rem]")}>
          <Link to={`/work/${c.slug}`} viewTransition onClick={openWindow} className="after:absolute after:inset-0 after:content-[''] transition-colors duration-300 group-hover:text-datum">
            {c.title}
          </Link>
        </h3>
        {large && <p className="mt-1 max-w-[60ch] text-graphite">{c.summary}</p>}
      </div>
      <QuickView c={c} open={quick} onOpenChange={setQuick} />
    </article>
  );
}

export function QuickView({ c, open, onOpenChange }: { c: CaseStudy; open: boolean; onOpenChange: (o: boolean) => void }) {
  const rs = results.filter((r) => r.slug === c.slug);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-fade-in fixed inset-0 z-50 bg-ink/35" />
        <Dialog.Content className="anim-sheet-in fixed inset-y-0 right-0 z-50 flex w-full max-w-[34rem] flex-col border-l border-ink bg-film text-ink">
          <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-rule px-5">
            <span className="t-label">Quick view</span>
            <Dialog.Close className="grid size-10 place-items-center rounded-full hover:bg-sheet-2" aria-label="Close quick view">
              <CloseIcon />
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-8 pt-5">
            {c.photo ? (
              <>
              <div className="sheet overflow-hidden">
                <Picture src={c.photo.src} urls={c.photo.urls} alt={c.photo.alt} sizes="34rem" className={cn("aspect-video w-full", coverFit(c.photo))} />
              </div>
              <PhotoCredit photo={c.photo} className="mt-2 text-[0.8rem] leading-snug text-graphite" />
              </>
            ) : (
              <div className="sheet p-5">
                <Schematic id={c.cover} caption={false} />
              </div>
            )}
            <p className="t-label mt-5">
              {c.org}, {c.period}
            </p>
            <Dialog.Title className="t-h3 mt-1 text-[1.45rem] [font-stretch:110%]">{c.title}</Dialog.Title>
            <Dialog.Description className="mt-3 text-graphite">{c.summary}</Dialog.Description>

            {rs.length > 0 && (
              <ul className="mt-6 divide-y divide-rule border-y border-rule">
                {rs.map((r) => (
                  <li key={r.what} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3.5">
                    <span className="t-figure text-[1.3rem] text-redline">{r.figure}</span>
                    <span className="text-[0.95rem] leading-snug">
                      {r.what}
                      <EvidenceTag type={r.evidence} className="mt-1.5 flex" />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <dl className="mt-6 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2 text-[0.95rem]">
              <dt className="t-label pt-0.5">Discipline</dt>
              <dd>{c.disciplines.map((d) => disciplines[d].label).join(", ")}</dd>
              <dt className="t-label pt-0.5">Tools</dt>
              <dd>{c.tools.join(", ")}</dd>
            </dl>
            {c.gallery && c.gallery.length > 0 && <Gallery figures={c.gallery} title={c.short} compact idPrefix={`q-${c.slug}-`} />}
          </div>
          <div className="border-t border-rule p-5">
            <Link to={`/work/${c.slug}`} viewTransition className="btn btn-ink w-full" onClick={() => onOpenChange(false)}>
              Read the case study
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
