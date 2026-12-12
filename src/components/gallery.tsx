import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";

import { ChevronLeft, ChevronRight, CloseIcon, ExpandIcon } from "@/components/icons";
import { Picture } from "@/components/picture";
import type { Figure } from "@/data/cases";

// Project images in a grid; any image opens full screen, with arrows and keyboard paging.
export function Gallery({ figures, title, compact = false, idPrefix = "" }: { figures: Figure[]; title: string; compact?: boolean; idPrefix?: string }) {
  const headingId = `${idPrefix}gallery-title`;
  const [open, setOpen] = useState<number | null>(null);
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + figures.length) % figures.length));
  const cur = open === null ? null : figures[open];

  return (
    <section aria-labelledby={headingId} className={compact ? "mt-8" : "mt-14"}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id={headingId} className={compact ? "t-h3" : "t-h2"}>
          From the project
        </h2>
        <p className="t-label">{figures.length === 1 ? "One image" : `${figures.length} images`} from the original work. Select {figures.length === 1 ? "it" : "one"} to enlarge.</p>
      </div>
      <ul className={compact ? "mt-4 grid gap-x-4 gap-y-6 sm:grid-cols-2" : "mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"}>
        {figures.map((f, i) => (
          <li key={f.src} className={i === 0 && figures.length > 2 ? (compact ? "sm:col-span-2" : "sm:col-span-2 lg:row-span-2") : ""}>
            <figure className="m-0">
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group relative block w-full overflow-hidden rounded-[3px] border border-rule bg-white transition-colors hover:border-ink"
                aria-label={`Enlarge: ${f.alt}`}
              >
                <Picture src={f.src} alt={f.alt} sizes={compact ? "(min-width: 640px) 23rem, 100vw" : undefined} className="aspect-[4/3] h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
                <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full border border-rule-strong bg-film/90 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <ExpandIcon className="size-4" />
                </span>
              </button>
              <figcaption className="mt-2.5 text-[0.92rem] leading-snug text-graphite">{f.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="anim-fade-in fixed inset-0 z-50 bg-[#07111f]/[0.97]" />
          <Dialog.Content
            className="anim-fade-in fixed inset-0 z-50 flex flex-col text-[#eaf1f8] outline-none"
            onKeyDown={(e) => {
              // Keep keys inside the viewer: inside a project window, Escape would otherwise close the window too.
              e.stopPropagation();
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
              <Dialog.Title className="t-label text-[#a9bdd3]">
                {title}, image {open !== null ? open + 1 : 0} of {figures.length}
              </Dialog.Title>
              <Dialog.Close className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label="Close">
                <CloseIcon />
              </Dialog.Close>
            </div>
            {cur && (
              <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16">
                <Picture key={cur.src} src={cur.src} alt={cur.alt} sizes="100vw" eager className="anim-fade-in max-h-full max-w-full rounded-[2px] bg-white object-contain" />
                {figures.length > 1 && (
                  <>
                    <button type="button" onClick={() => go(-1)} className="absolute left-2 grid size-11 place-items-center rounded-full bg-black/40 hover:bg-black/60 sm:left-4" aria-label="Previous image">
                      <ChevronLeft />
                    </button>
                    <button type="button" onClick={() => go(1)} className="absolute right-2 grid size-11 place-items-center rounded-full bg-black/40 hover:bg-black/60 sm:right-4" aria-label="Next image">
                      <ChevronRight />
                    </button>
                  </>
                )}
              </div>
            )}
            <Dialog.Description className="mx-auto max-w-[70ch] px-6 py-5 text-center text-[0.95rem] leading-snug text-[#c9d6e4]">
              {cur?.caption}
            </Dialog.Description>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
