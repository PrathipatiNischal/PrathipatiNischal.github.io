import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";

import { CaseCard } from "@/components/case-card";
import { DetonationChart, SuspensionCharts } from "@/components/charts";
import { EvidenceTag } from "@/components/evidence";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { Gallery } from "@/components/gallery";
import { ModelViewer } from "@/components/model-viewer";
import { Markdown } from "@/components/markdown";
import { coverFit, Picture, PhotoCredit } from "@/components/picture";
import { Schematic } from "@/components/schematic";
import { caseBySlug, cases, disciplines } from "@/data/cases";
import { results } from "@/data/content";
import { headingsOf, loadArticle } from "@/lib/articles";
import { usePageMeta } from "@/lib/meta";
import { CountUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import NotFound from "@/pages/not-found";

const CHARTS: Record<string, () => React.ReactElement> = {
  "detonation-cfd": DetonationChart,
  "msc-suspension": SuspensionCharts,
};

export default function CasePage() {
  const { slug = "" } = useParams();
  const c = caseBySlug(slug);
  usePageMeta(c?.title ?? "Not found", c?.summary);

  const [md, setMd] = useState<string | null>(null);
  const [active, setActive] = useState<string>("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let live = true;
    setMd(null);
    loadArticle(slug).then((t) => live && setMd(t ?? ""));
    return () => {
      live = false;
    };
  }, [slug]);

  const toc = useMemo(() => (md ? headingsOf(md) : []), [md]);

  useEffect(() => {
    if (!toc.length) return;
    const els = toc.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [toc]);

  useEffect(() => {
    const on = () => {
      const el = document.getElementById("case-body");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setProgress(Math.min(1, Math.max(0, -r.top / Math.max(1, total))));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [md]);

  if (!c) return <NotFound />;

  const idx = cases.findIndex((x) => x.slug === c.slug);
  const prev = cases[(idx - 1 + cases.length) % cases.length];
  const next = cases[(idx + 1) % cases.length];
  const rs = results.filter((r) => r.slug === c.slug);
  const related = cases
    .filter((x) => x.slug !== c.slug && x.disciplines.some((d) => c.disciplines.includes(d)))
    .slice(0, 3);
  const Chart = CHARTS[c.slug];

  return (
    <article>
      <div
        className="fixed inset-x-0 top-[var(--hdr,var(--header-h))] z-30 h-[2px] origin-left bg-datum transition-[top] duration-500"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />
      <div className="wrap pt-10 md:pt-14">
        <nav aria-label="Breadcrumb" className="t-label">
          <Link to="/" viewTransition className="hover:text-ink">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <Link to="/work" viewTransition className="hover:text-ink">
            Work
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink">{c.short}</span>
        </nav>
        <h1 className="t-title mt-4 max-w-[22ch]">{c.title}</h1>
        <p className="t-lead mt-5">{c.summary}</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          {c.photo ? (
            <figure className="m-0">
              <div className="sheet overflow-hidden" style={{ viewTransitionName: `cover-${c.slug}` }}>
                <Picture src={c.photo.src} urls={c.photo.urls} alt={c.photo.alt} eager sizes="(min-width: 1024px) 60vw, 100vw" className={cn("aspect-[16/10] w-full", coverFit(c.photo))} />
              </div>
              <figcaption className="mt-3 text-sm text-graphite">
                <PhotoCredit photo={c.photo} />
              </figcaption>
            </figure>
          ) : (
            <div className="sheet grid place-items-center p-6 sm:p-10" style={{ viewTransitionName: `cover-${c.slug}` }}>
              <Schematic id={c.cover} className="w-full max-w-[44rem]" />
            </div>
          )}
          <dl className="grid content-start border-t border-ink text-[0.97rem]">
            {[
              ["Where", c.org],
              ["When", c.period],
              ["Type", c.scope],
              ["Discipline", c.disciplines.map((d) => disciplines[d].label).join(", ")],
              ["Tools", c.tools.join(", ")],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-rule py-3">
                <dt className="t-label pt-0.5">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[7rem_1fr] gap-4 border-b border-rule py-3">
              <dt className="t-label pt-0.5">Evidence</dt>
              <dd className="flex flex-wrap gap-x-4 gap-y-1">
                {c.evidence.map((e) => (
                  <EvidenceTag key={e} type={e} className="text-ink" />
                ))}
              </dd>
            </div>
          </dl>
        </div>

        {c.photo?.credit && (
          <figure className="sheet mt-6 grid place-items-center p-6 sm:p-10">
            <Schematic id={c.cover} className="w-full max-w-[44rem]" />
          </figure>
        )}

        {rs.length > 0 && (
          <section aria-label="Key results" className="mt-10">
            <ul
              className={cn(
                "grid overflow-hidden rounded-[3px] border border-rule bg-sheet",
                rs.length >= 2 && "sm:grid-cols-2",
                rs.length === 3 && "lg:grid-cols-3",
                rs.length >= 4 && "lg:grid-cols-4",
              )}
            >
              {rs.map((r, i) => (
                <li
                  key={r.what}
                  className={cn(
                    "flex flex-col gap-3 p-5 sm:p-6",
                    rs.length === 1 && "sm:flex-row sm:items-baseline sm:gap-8",
                    i > 0 && "border-t border-rule",
                    rs.length >= 2 && i % 2 === 1 && "sm:border-l sm:border-t-0",
                    rs.length >= 3 && i > 0 && "lg:border-l lg:border-t-0",
                  )}
                >
                  <CountUp text={r.figure} className="t-figure shrink-0 text-[2rem] text-redline" />
                  <span className="text-[0.97rem] leading-snug">
                    {r.what}
                    <EvidenceTag type={r.evidence} className="mt-3 flex" />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {c.illustration && (
          <figure className="mt-10 max-w-[64rem]">
            <div className="relative overflow-hidden rounded-[3px] border border-rule">
              <Picture src={c.illustration.src} alt={c.illustration.alt} sizes="(min-width: 1024px) 64rem, 100vw" className="aspect-video w-full object-cover" />
              {c.illustration.tag && (
                <span className="t-label pointer-events-none absolute left-3 top-3 rounded-[3px] bg-film/85 px-2 py-0.5 text-[0.72rem] text-graphite backdrop-blur-sm">{c.illustration.tag}</span>
              )}
            </div>
            <PhotoCredit photo={c.illustration} className="mt-2.5 text-[0.92rem] leading-snug text-graphite" />
          </figure>
        )}

        {c.model && (
          <section aria-labelledby="model-title" className="mt-14">
            <h2 id="model-title" className="t-h2">
              The 3D model
            </h2>
            <ModelViewer {...c.model} className="mt-6 max-w-[64rem]" />
          </section>
        )}

        {c.gallery && c.gallery.length > 0 && <Gallery figures={c.gallery} title={c.short} />}

        <div id="case-body" className="mt-14 grid gap-10 lg:grid-cols-[13rem_1fr] lg:gap-16">
          <aside className="hidden lg:block">
            {toc.length > 0 && (
              <nav aria-label="On this page" className="sticky top-[calc(var(--header-h)+2rem)]">
                <p className="t-label mb-3">On this page</p>
                <ul className="space-y-1 border-l border-rule">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a
                        href={`#${t.id}`}
                        className={cn(
                          "-ml-px block border-l-2 py-1 pl-4 text-[0.95rem] transition-colors",
                          active === t.id ? "border-datum text-ink" : "border-transparent text-graphite hover:text-ink",
                        )}
                      >
                        {t.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>
          <div>
            {Chart && (
              <div className="sheet mb-12 max-w-[68ch] p-6 sm:p-8">
                <Chart />
              </div>
            )}
            {md === null ? (
              <div className="space-y-4" aria-busy="true">
                {[90, 70, 85, 60].map((w) => (
                  <div key={w} className="h-4 rounded-[2px] bg-sheet-2" style={{ width: `${w}%` }} />
                ))}
              </div>
            ) : (
              <Markdown source={md} />
            )}
          </div>
        </div>

        <nav aria-label="More case studies" className="mt-20 grid gap-px overflow-hidden rounded-[3px] border border-ink bg-ink sm:grid-cols-2">
          <Link to={`/work/${prev.slug}`} viewTransition className="group flex items-center gap-4 bg-film p-6 transition-colors hover:bg-sheet">
            <ChevronLeft className="shrink-0 transition-transform group-hover:-translate-x-1" />
            <span>
              <span className="t-label block">Previous</span>
              <span className="mt-1 block font-[620] leading-snug">{prev.title}</span>
            </span>
          </Link>
          <Link to={`/work/${next.slug}`} viewTransition className="group flex items-center justify-end gap-4 bg-film p-6 text-right transition-colors hover:bg-sheet">
            <span>
              <span className="t-label block">Next</span>
              <span className="mt-1 block font-[620] leading-snug">{next.title}</span>
            </span>
            <ChevronRight className="shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        </nav>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="related-title">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-title" className="t-h2">
                Related work
              </h2>
              <Link to={`/work?d=${c.disciplines[0]}`} viewTransition className="link font-[600]">
                All {disciplines[c.disciplines[0]].label.toLowerCase()}
              </Link>
            </div>
            <div className="mt-8 grid gap-x-6 gap-y-12 xs:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => (
                <CaseCard key={r.slug} c={r} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
