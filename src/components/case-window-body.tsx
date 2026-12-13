import { useEffect, useState } from "react";

import { DetonationChart, SuspensionCharts } from "@/components/charts";
import { EvidenceTag } from "@/components/evidence";
import { Markdown } from "@/components/markdown";
import { Gallery } from "@/components/gallery";
import { ModelViewer } from "@/components/model-viewer";
import { coverFit, Picture, PhotoCredit } from "@/components/picture";
import { Schematic } from "@/components/schematic";
import { caseBySlug, disciplines } from "@/data/cases";
import { results } from "@/data/content";
import { loadArticle } from "@/lib/articles";
import { cn } from "@/lib/utils";

const CHARTS: Record<string, () => React.ReactElement> = {
  "detonation-cfd": DetonationChart,
  "msc-suspension": SuspensionCharts,
};

export default function CaseWindowBody({ slug }: { slug: string }) {
  const c = caseBySlug(slug);
  const [md, setMd] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    loadArticle(slug).then((t) => live && setMd(t ?? ""));
    return () => {
      live = false;
    };
  }, [slug]);
  if (!c) return null;
  const rs = results.filter((r) => r.slug === c.slug);
  const Chart = CHARTS[c.slug];
  return (
    <div className="px-6 pb-10 pt-5">
      <p className="t-label">
        {c.org}, {c.period} · {c.scope}
      </p>
      <h2 className="t-h3 mt-1 text-[1.5rem] [font-stretch:110%]">{c.title}</h2>
      <p className="mt-3 text-graphite">{c.summary}</p>

      <div className="mt-5">
        {c.photo ? (
          <>
            <div className="sheet overflow-hidden">
              <Picture src={c.photo.src} urls={c.photo.urls} alt={c.photo.alt} sizes="46rem" className={cn("aspect-video w-full", coverFit(c.photo))} />
            </div>
            <PhotoCredit photo={c.photo} className="mt-2 text-[0.8rem] leading-snug text-graphite" />
          </>
        ) : (
          <div className="sheet p-5">
            <Schematic id={c.cover} caption={false} />
          </div>
        )}
      </div>

      {rs.length > 0 && (
        <ul className="mt-6 divide-y divide-rule border-y border-rule">
          {rs.map((x) => (
            <li key={x.what} className="grid grid-cols-[7rem_1fr] gap-4 py-3.5">
              <span className="t-figure text-[1.35rem] text-redline">{x.figure}</span>
              <span className="text-[0.95rem] leading-snug">
                {x.what}
                <EvidenceTag type={x.evidence} className="mt-1.5 flex" />
              </span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-6 grid grid-cols-[7rem_1fr] gap-x-4 gap-y-2 text-[0.95rem]">
        <dt className="t-label pt-0.5">Discipline</dt>
        <dd>{c.disciplines.map((d) => disciplines[d].label).join(", ")}</dd>
        <dt className="t-label pt-0.5">Tools</dt>
        <dd>{c.tools.join(", ")}</dd>
      </dl>

      {c.illustration && (
        <figure className="mt-8">
          <div className="relative overflow-hidden rounded-[3px] border border-rule">
            <Picture src={c.illustration.src} alt={c.illustration.alt} sizes="46rem" className="aspect-video w-full object-cover" />
            {c.illustration.tag && (
              <span className="t-label pointer-events-none absolute left-3 top-3 rounded-[3px] bg-film/85 px-2 py-0.5 text-[0.72rem] text-graphite backdrop-blur-sm">{c.illustration.tag}</span>
            )}
          </div>
          <PhotoCredit photo={c.illustration} className="mt-2.5 text-[0.92rem] leading-snug text-graphite" />
        </figure>
      )}

      {Chart && (
        <div className="sheet mt-8 p-5">
          <Chart />
        </div>
      )}

      {c.model && (
        <section aria-labelledby={`w-${c.slug}-model-title`} className="mt-8">
          <h2 id={`w-${c.slug}-model-title`} className="t-h3">
            The 3D model
          </h2>
          <ModelViewer {...c.model} className="mt-4" />
        </section>
      )}

      {c.gallery && c.gallery.length > 0 && <Gallery figures={c.gallery} title={c.short} compact idPrefix={`w-${c.slug}-`} />}

      <div className="mt-8">
        {md === null ? <p className="t-label">Loading the case study…</p> : md ? <Markdown source={md} idPrefix={`w-${c.slug}-`} /> : null}
      </div>
    </div>
  );
}
