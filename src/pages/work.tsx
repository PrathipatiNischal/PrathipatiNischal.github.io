import { useMemo } from "react";
import { flushSync } from "react-dom";
import { Link, useSearchParams } from "react-router";

import { CaseCard } from "@/components/case-card";
import { cases, disciplines, scopeNote, type Discipline } from "@/data/cases";
import type { Scope } from "@/data/content";
import { usePageMeta } from "@/lib/meta";
import { withTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";

const SCOPES: Scope[] = ["Industry", "Independent", "Academic"];
const SORTS = { featured: "Featured first", newest: "Newest first" } as const;
type Sort = keyof typeof SORTS;

export default function Work() {
  usePageMeta("Work", "Case studies in CFD, FEA, design for manufacture, vehicle dynamics and EV motors, each result labelled with how it is known.");
  const [params, setParams] = useSearchParams();
  const d = params.get("d") as Discipline | null;
  const s = params.get("s") as Scope | null;
  const sort = (params.get("sort") as Sort) || "featured";
  const q = params.get("q") ?? "";

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    // Cards carry view-transition names, so filtering animates them into their new places.
    withTransition(() => flushSync(() => setParams(next, { replace: true, preventScrollReset: true })));
  };

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = cases.filter(
      (c) =>
        (!d || c.disciplines.includes(d)) &&
        (!s || c.scope === s) &&
        (!needle || `${c.title} ${c.org} ${c.summary} ${c.tools.join(" ")}`.toLowerCase().includes(needle)),
    );
    return out.sort((a, b) =>
      sort === "newest" ? b.sort - a.sort : Number(!!b.featured) - Number(!!a.featured) || b.sort - a.sort,
    );
  }, [d, s, q, sort]);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of cases) for (const x of c.disciplines) m[x] = (m[x] ?? 0) + 1;
    return m;
  }, []);

  const heading = d ? disciplines[d].label : "All work";

  return (
    <div className="wrap pt-10 md:pt-14">
      <nav aria-label="Breadcrumb" className="t-label">
        <Link to="/" viewTransition className="hover:text-ink">
          Home
        </Link>
        <span aria-hidden="true"> / </span>
        <span className="text-ink">Work</span>
      </nav>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="t-title">{heading}</h1>
        <p className="t-label text-[0.95rem]" aria-live="polite">
          {list.length} {list.length === 1 ? "case study" : "case studies"}
        </p>
      </div>
      <p className="t-lead mt-4">
        Industry work, independent projects and university work. Open any card for the full write-up, or use Quick view to see the results first.
      </p>

      {/* Filters, kept in the URL so a filtered view can be shared. */}
      <div className="z-30 -mx-5 mt-8 md:sticky md:top-[var(--hdr,var(--header-h))] md:transition-[top] md:duration-500 border-y border-rule bg-film/90 px-5 py-3 backdrop-blur-md md:-mx-10 md:px-10">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1" role="group" aria-label="Filter by discipline">
          <button type="button" className="chip" aria-pressed={!d} onClick={() => set("d", null)}>
            All <span className="num opacity-60">{cases.length}</span>
          </button>
          {(Object.keys(disciplines) as Discipline[]).map((key) => (
            <button key={key} type="button" className="chip" aria-pressed={d === key} onClick={() => set("d", d === key ? null : key)}>
              {disciplines[key].label} <span className="num opacity-60">{counts[key] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex rounded-full border border-rule-strong p-0.5" role="group" aria-label="Filter by type of work">
            {[null, ...SCOPES].map((sc) => (
              <button
                key={sc ?? "all"}
                type="button"
                aria-pressed={s === sc}
                onClick={() => set("s", sc)}
                className={cn(
                  "h-8 rounded-full px-3.5 text-[0.88rem] font-[560] transition-colors duration-300 active:scale-95",
                  s === sc ? "bg-ink text-film" : "hover:bg-sheet-2",
                )}
              >
                {sc ?? "Any"}
              </button>
            ))}
          </div>
          <label className="flex min-w-[12rem] flex-1 items-center gap-2 border-b border-rule-strong pb-1 focus-within:border-ink sm:max-w-xs">
            <span className="sr-only">Search case studies</span>
            <input
              value={q}
              onChange={(e) => set("q", e.target.value || null)}
              placeholder="Filter by tool or keyword, e.g. ANSYS"
              className="w-full bg-transparent py-1 text-[0.95rem] outline-none placeholder:text-graphite"
            />
          </label>
          <label className="ml-auto flex items-center gap-2 text-[0.9rem]">
            <span className="t-label">Sort</span>
            <select
              value={sort}
              onChange={(e) => set("sort", e.target.value === "featured" ? null : e.target.value)}
              className="h-8 rounded-full border border-rule-strong bg-film px-3 text-[0.9rem] font-[560]"
            >
              {(Object.keys(SORTS) as Sort[]).map((k) => (
                <option key={k} value={k}>
                  {SORTS[k]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {s && <p className="mt-5 text-graphite">{scopeNote[s]}</p>}

      {list.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 xs:grid-cols-2 lg:grid-cols-3">
          {list.map((c, i) => (
            <CaseCard key={c.slug} c={c} index={i} />
          ))}
        </div>
      ) : (
        <div className="sheet mt-10 p-10 text-center">
          <p className="t-h3">No case study matches these filters.</p>
          <p className="mt-2 text-graphite">Clear a filter, or search for a tool such as SolidWorks or OpenFOAM.</p>
          <button type="button" className="btn btn-ink mt-6" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
