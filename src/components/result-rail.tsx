import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { EvidenceTag } from "@/components/evidence";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import type { Result } from "@/data/content";
import { cn } from "@/lib/utils";

// A horizontally scrolling strip of measured, reported, simulated and calculated results.
// Laid out like a row of dimension callouts on one long sheet, not as separate cards.
export function ResultRail({ items, label }: { items: Result[]; label: string }) {
  const scroller = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => {
    update();
    const el = scroller.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const by = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-end gap-2">
        <button type="button" onClick={() => by(-1)} disabled={edge.start} className="grid size-10 place-items-center rounded-full border border-rule-strong transition hover:border-ink disabled:opacity-35" aria-label="Previous results">
          <ChevronLeft />
        </button>
        <button type="button" onClick={() => by(1)} disabled={edge.end} className="grid size-10 place-items-center rounded-full border border-rule-strong transition hover:border-ink disabled:opacity-35" aria-label="Next results">
          <ChevronRight />
        </button>
      </div>
      <ul
        ref={scroller}
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[3px] border border-rule bg-sheet"
      >
        {items.map((r, i) => {
          const body = (
            <>
              <span className="t-figure block text-[2.4rem] text-ink transition-colors group-hover:text-redline sm:text-[2.75rem]">{r.figure}</span>
              <span className="mt-4 block text-[0.97rem] leading-snug">{r.what}</span>
              <span className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
                <span className="t-label text-ink">{r.where}</span>
                <EvidenceTag type={r.evidence} />
              </span>
            </>
          );
          return (
            <li
              key={i}
              className={cn(
                "flex w-[82%] shrink-0 snap-start flex-col xs:w-[19rem] sm:w-[21rem]",
                i > 0 && "border-l border-rule",
              )}
            >
              {r.slug ? (
                <Link to={`/work/${r.slug}`} viewTransition className="group flex h-full flex-col p-6 transition-colors hover:bg-sheet-2">
                  {body}
                </Link>
              ) : (
                <div className="group flex h-full flex-col p-6">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
