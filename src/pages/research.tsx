import { Link } from "react-router";

import { DetonationChart, SuspensionChart } from "@/components/charts";
import { education, profile, research } from "@/data/content";
import { usePageMeta } from "@/lib/meta";

const BASE = import.meta.env.BASE_URL;

export default function Research() {
  usePageMeta("Research", "Research interests in high-fidelity CFD, verification and validation, and data-driven surrogate models, with the work behind them.");

  return (
    <div className="wrap pt-10 md:pt-14">
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <h1 className="t-title max-w-[16ch]">Research interests</h1>
          <p className="t-lead mt-5">{research.intro}</p>
          <ul className="mt-8 border-t border-ink">
            {research.interests.map((i) => (
              <li key={i} className="border-b border-rule py-4 text-[1.15rem] font-[560] leading-snug [font-stretch:104%]">
                {i}
              </li>
            ))}
          </ul>
        </div>
        <aside className="sheet self-start p-6">
          <h2 className="t-h3">For a supervisor reading this</h2>
          <p className="mt-3 text-graphite">
            The academic CV lists modules, methods and results in three pages. Every figure on this site says whether it was tested, reported, simulated or calculated, and the limits of each study are written into its case study.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={BASE + profile.cvAcademic} target="_blank" rel="noopener" className="btn btn-ink">
              Download academic CV
            </a>
            <a href={`mailto:${profile.email}`} className="btn btn-line">
              Email me
            </a>
          </div>
        </aside>
      </div>

      <section className="mt-20" aria-labelledby="themes-title">
        <h2 id="themes-title" className="t-h2">
          The work behind the interests
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[3px] border border-rule bg-rule md:grid-cols-2">
          {research.themes.map((t) => (
            <Link key={t.title} to={`/work/${t.slug}`} viewTransition className="group flex flex-col bg-sheet p-6 transition-colors hover:bg-sheet-2 sm:p-8">
              <h3 className="t-h3 group-hover:text-redline">{t.title}</h3>
              <p className="mt-3 text-graphite">{t.body}</p>
              <span className="link mt-auto pt-5 text-[0.95rem] font-[600] text-ink">Open the case study</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-6 lg:grid-cols-2" aria-label="Results in figures">
        <div className="sheet p-6 sm:p-8">
          <DetonationChart />
        </div>
        <div className="sheet p-6 sm:p-8">
          <SuspensionChart />
        </div>
      </section>

      <section className="mt-20 grid gap-6 md:grid-cols-[14rem_1fr] md:gap-10" aria-labelledby="next-title">
        <h2 id="next-title" className="t-h2">
          A direction I would like to take
        </h2>
        <p className="max-w-[66ch] text-[1.15rem] leading-relaxed">{research.proposed}</p>
      </section>

      <section className="mt-20 grid gap-6 md:grid-cols-[14rem_1fr] md:gap-10" aria-labelledby="training-title">
        <h2 id="training-title" className="t-h2">
          Training
        </h2>
        <div className="divide-y divide-rule border-y border-rule">
          {education.map((e) => (
            <div key={e.degree} className="py-5">
              <p className="font-[640]">
                {e.degree}, {e.school} <span className="num font-[480] text-graphite">({e.dates})</span>
              </p>
              <p className="mt-2 text-[0.97rem] text-graphite">{e.modules.join(", ")}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-6 md:grid-cols-[14rem_1fr] md:gap-10" aria-labelledby="other-title">
        <h2 id="other-title" className="t-h2">
          Other projects
        </h2>
        <ul className="divide-y divide-rule border-y border-rule">
          {research.other.map((o) => (
            <li key={o.name} className="py-5">
              <p className="font-[640]">{o.name}</p>
              <p className="mt-1 text-[0.97rem] text-graphite">{o.detail}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
