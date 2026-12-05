import { Link } from "react-router";

import { cases } from "@/data/cases";
import { education, independent, roles, teams, type Role } from "@/data/content";
import { usePageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

function RoleBlock({ r }: { r: Role }) {
  return (
    <li className="relative grid gap-3 border-t border-rule py-8 md:grid-cols-[12rem_1fr] md:gap-10">
      <div>
        <p className={cn("num font-[620] [font-stretch:104%]", r.upcoming && "text-redline")}>{r.dates}</p>
        <p className="t-label mt-1">{r.place}</p>
      </div>
      <div>
        <h3 className="t-h3 text-[1.35rem] [font-stretch:110%]">
          {r.role}
          <span className="font-[480] text-graphite">, {r.org}</span>
        </h3>
        <p className="mt-2 text-graphite">{r.context}</p>
        {r.bullets.length > 0 && (
          <ul className="mt-5 max-w-[72ch] space-y-3">
            {r.bullets.map((b) => (
              <li key={b} className="flex gap-3 leading-relaxed">
                <span aria-hidden="true" className="mt-[0.8em] h-[2px] w-3.5 shrink-0 bg-redline" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
        {(r.tools.length > 0 || r.slug) && (
          <div className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            {r.tools.length > 0 && (
              <p className="text-[0.92rem] text-graphite">
                <span className="t-label mr-2 text-ink">Tools</span>
                {r.tools.join(", ")}
              </p>
            )}
            {r.slug && (
              <Link to={`/work/${r.slug}`} viewTransition className="link text-[0.95rem] font-[600]">
                Read the case study
              </Link>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default function Experience() {
  usePageMeta("Experience", "Industrial roles at JCB, Caterpillar and Pitti Engineering, independent projects, a student team, and degrees from Leeds and VIT.");
  const indep = cases.filter((c) => c.scope === "Independent");

  return (
    <div className="wrap pt-10 md:pt-14">
      <h1 className="t-title">Experience</h1>
      <p className="t-lead mt-4">
        Just under two years in industry across EV traction motors, powertrain components and off-highway machinery, an MSc from Leeds, and independent projects since February 2026.
      </p>

      <section className="mt-12" aria-labelledby="roles-title">
        <h2 id="roles-title" className="t-h2">
          Industry
        </h2>
        <ol className="mt-4 border-b border-rule">
          {roles.map((r) => (
            <RoleBlock key={`${r.org}-${r.dates}`} r={r} />
          ))}
        </ol>
      </section>

      <section className="mt-16" aria-labelledby="indep-title">
        <div className="grid gap-3 md:grid-cols-[12rem_1fr] md:gap-10">
          <div>
            <p className="num font-[620]">{independent.dates}</p>
            <p className="t-label mt-1">{independent.place}</p>
          </div>
          <div>
            <h2 id="indep-title" className="t-h2">
              {independent.title}
            </h2>
            <p className="mt-3 max-w-[70ch] text-graphite">{independent.intro}</p>
            <ul className="mt-6 grid gap-px overflow-hidden rounded-[3px] border border-rule bg-rule sm:grid-cols-2">
              {indep.map((c) => (
                <li key={c.slug} className="bg-sheet">
                  <Link to={`/work/${c.slug}`} viewTransition className="group flex h-full flex-col p-5 transition-colors hover:bg-sheet-2">
                    <span className="t-figure text-[1.6rem] text-redline">{c.headline.figure}</span>
                    <span className="t-label mt-1">{c.headline.label}</span>
                    <span className="mt-3 font-[620] leading-snug group-hover:text-redline">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="team-title">
        <h2 id="team-title" className="t-h2">
          Student team
        </h2>
        <ol className="mt-4 border-b border-rule">
          {teams.map((r) => (
            <RoleBlock key={r.org} r={r} />
          ))}
        </ol>
      </section>

      <section className="mt-16" aria-labelledby="edu-title">
        <h2 id="edu-title" className="t-h2">
          Education
        </h2>
        <ol className="mt-4 border-b border-rule">
          {education.map((e) => (
            <li key={e.degree} className="grid gap-3 border-t border-rule py-8 md:grid-cols-[12rem_1fr] md:gap-10">
              <p className="num font-[620]">{e.dates}</p>
              <div>
                <h3 className="t-h3 text-[1.35rem] [font-stretch:110%]">
                  {e.degree}
                  <span className="font-[480] text-graphite">, {e.school}</span>
                </h3>
                <p className="mt-2">{e.detail}</p>
                <p className="mt-3 max-w-[72ch] text-[0.95rem] text-graphite">
                  <span className="t-label mr-2 text-ink">Relevant modules</span>
                  {e.modules.join(", ")}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
