import { Link } from "react-router";

import { CaseCard } from "@/components/case-card";
import { DetonationChart } from "@/components/charts";
import { EvidenceLegend } from "@/components/evidence";
import { FlowField } from "@/components/flow-field";
import { ResultRail } from "@/components/result-rail";
import { cases } from "@/data/cases";
import { capabilities, profile, research, results, status } from "@/data/content";
import { usePageMeta } from "@/lib/meta";

const BASE = import.meta.env.BASE_URL;
const PLACES = ["JCB", "Caterpillar", "Pitti Engineering", "University of Leeds", "VIT Vellore"];

export default function Home() {
  usePageMeta();
  const featured = cases.filter((c) => c.featured);

  return (
    <>
      {/* Hero: the drawing sheet with a live flow field. */}
      <section className="wrap pt-5 md:pt-8" aria-labelledby="hero-title">
        <div className="zone-frame overflow-hidden">
          <div className="relative flex flex-col lg:grid lg:min-h-[min(80vh,48rem)]">
            <FlowField className="relative order-2 h-[19rem] border-y border-rule sm:h-[22rem] lg:absolute lg:inset-0 lg:order-none lg:h-auto lg:border-0" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] hidden bg-[linear-gradient(90deg,var(--sheet)_0%,color-mix(in_srgb,var(--sheet)_78%,transparent)_36%,transparent_58%)] lg:block"
            />
            <div className="pointer-events-none relative z-[2] order-1 flex flex-col p-6 pt-8 sm:p-10 lg:order-none lg:p-14">
              <p className="t-label hero-fade text-ink" style={{ ["--d" as string]: "0s" }}>
                {profile.role}, {profile.location}
              </p>
              <h1 id="hero-title" className="t-display mt-4 max-w-[13ch]" aria-label="Design it, simulate it, then check it against the test.">
                {["Design it,", "simulate it,", "then check it", "against the test."].map((line, i) => (
                  <span key={line} className="hero-line" aria-hidden="true">
                    <span style={{ ["--i" as string]: i }}>{line}</span>
                  </span>
                ))}
              </h1>
              <p className="t-lead hero-fade mt-6 max-w-[46ch] text-ink/80" style={{ ["--d" as string]: "0.5s" }}>
                {profile.intro}
              </p>
              <div className="hero-fade pointer-events-auto mt-8 flex flex-wrap gap-3" style={{ ["--d" as string]: "0.65s" }}>
                <Link to="/work" viewTransition className="btn btn-ink">
                  See the work
                </Link>
                <a href={BASE + profile.cvAcademic} target="_blank" rel="noopener" className="btn btn-line bg-sheet/70 backdrop-blur-sm">
                  Download academic CV
                </a>
              </div>
            </div>

            {/* Title block, as on a drawing. */}
            <dl className="hero-block pointer-events-auto relative z-[2] order-3 m-4 grid self-stretch overflow-hidden rounded-[4px] border-[1.5px] border-ink bg-sheet shadow-[var(--shadow)] text-[0.88rem] sm:m-6 sm:ml-auto sm:w-[25rem] lg:absolute lg:bottom-6 lg:right-6 lg:m-0">
              <div className="grid grid-cols-[6.2rem_1fr] border-b border-ink">
                <dt className="t-label border-r border-ink px-3 py-2">Drawn by</dt>
                <dd className="px-3 py-2 font-[640]">{profile.name}</dd>
              </div>
              <div className="grid grid-cols-[6.2rem_1fr] border-b border-ink">
                <dt className="t-label border-r border-ink px-3 py-2">Discipline</dt>
                <dd className="px-3 py-2">{profile.headline}</dd>
              </div>
              <div className="grid grid-cols-[6.2rem_1fr] border-b border-ink">
                <dt className="t-label border-r border-ink px-3 py-2">Next</dt>
                <dd className="px-3 py-2">Graduate Engineer Trainee, Pitti Engineering, January 2027</dd>
              </div>
              <div className="grid grid-cols-[6.2rem_1fr]">
                <dt className="t-label border-r border-ink px-3 py-2">Figure</dt>
                <dd className="px-3 py-2 leading-snug text-graphite">
                  Potential flow past a cylinder, computed live. Drag the cylinder, or sweep the pointer across the flow to stir it. <span className="text-redline">Orange</span> marks flow faster than 1.6 times the free stream.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="wrap mt-8" aria-label="Where I have worked and studied">
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-2 border-y border-rule py-4 text-[1.05rem] font-[640] [font-stretch:112%] text-graphite">
          <li className="t-label mr-2 text-graphite">Worked and studied at</li>
          {PLACES.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <section className="wrap mt-20 md:mt-28" aria-labelledby="results-title">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <div>
            <h2 id="results-title" className="t-title max-w-[16ch]">
              Results, and how each one is known
            </h2>
            <p className="t-lead mt-4">
              A number on a portfolio means little without its source. Each result below says whether it came from a test, was reported at work, was simulated or was calculated.
            </p>
          </div>
          <EvidenceLegend className="sheet p-5" data-reveal />
        </div>
        <div className="mt-8">
          <ResultRail items={results} label="Results" />
        </div>
      </section>

      <section className="wrap mt-20 md:mt-28" aria-labelledby="work-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="work-title" className="t-title">
            Selected work
          </h2>
          <Link to="/work" viewTransition className="link text-[1.02rem] font-[600]">
            All {cases.length} case studies
          </Link>
        </div>
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <CaseCard c={featured[0]} large className="sm:col-span-2 lg:row-span-2" />
          {featured.slice(1).map((c, i) => (
            <CaseCard key={c.slug} c={c} index={i + 1} />
          ))}
        </div>
      </section>

      <section className="wrap mt-20 md:mt-28" aria-labelledby="how-title">
        <h2 id="how-title" className="t-title max-w-[18ch]">
          What I bring to a team
        </h2>
        <div className="mt-10 grid border-t border-ink md:grid-cols-3">
          {capabilities.map((c, i) => (
            <div key={c.title} data-reveal style={{ ["--i" as string]: i }} className={`py-7 md:pr-8 ${i > 0 ? "border-t border-rule md:border-l md:border-t-0 md:pl-8" : ""}`}>
              <h3 className="t-h3">{c.title}</h3>
              <p className="mt-3 text-graphite">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap mt-20 md:mt-28" aria-labelledby="research-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <h2 id="research-title" className="t-title max-w-[15ch]">
              Towards doctoral research in CFD
            </h2>
            <p className="t-lead mt-5">{research.intro}</p>
            <ul className="mt-6 space-y-3">
              {research.interests.map((i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.8em] h-[2px] w-4 shrink-0 bg-datum" />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
            <Link to="/research" viewTransition className="btn btn-line mt-8">
              Read the research page
            </Link>
          </div>
          <div className="sheet self-start p-6 shadow-[var(--shadow)] sm:p-8" data-reveal>
            <DetonationChart />
            <Link to="/work/detonation-cfd" viewTransition className="link mt-6 inline-block font-[600]">
              How the detonation model was set up
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap mt-20 md:mt-28" aria-labelledby="now-title">
        <div className="grid gap-6 border-t border-ink pt-8 md:grid-cols-[14rem_1fr]">
          <h2 id="now-title" className="t-h2">
            {status.asOf}
          </h2>
          <dl className="divide-y divide-rule">
            {status.items.map((s) => (
              <div key={s.label} className="grid gap-1 py-4 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="t-label pt-0.5">{s.label}</dt>
                <dd className="text-[1.08rem]">{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
