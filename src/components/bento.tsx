// "At a glance": the home page as a grid of glass widgets. Every figure comes from the same
// content file as the rest of the site, so the evidence labels travel with it.
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";

import { EvidenceTag } from "@/components/evidence";
import { F1Scene } from "@/components/f1-scene";
import { useWindows } from "@/components/windows";
import { ExperienceIcon, ResearchIcon, WorkIcon, AboutIcon, DownloadIcon } from "@/components/icons";
import { profile, results, roles, skills, status } from "@/data/content";
import { CountUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL;

const spot = {
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  },
};

function Widget({ title, icon, className, children, i = 0 }: { title: string; icon?: ReactNode; className?: string; children: ReactNode; i?: number }) {
  return (
    <section className={cn("widget glass flex flex-col p-5 sm:p-6", className)} data-reveal style={{ ["--i" as string]: i }} {...spot}>
      <h3 className="t-label mb-4 flex items-center gap-2 text-ink">
        {icon && <span className="grid size-6 place-items-center rounded-[7px] bg-datum-soft text-datum [&_svg]:size-4">{icon}</span>}
        {title}
      </h3>
      {children}
    </section>
  );
}

const shortTool = (s: string) => s.replace(/\s*\(.*?\)\s*/g, " ").replace(/:.*/, "").trim();

export function Bento() {
  const { canWindow, openCase } = useWindows();
  const navigate = useNavigate();
  const openF1 = () => (canWindow ? openCase("f1-aero") : navigate("/work/f1-aero"));
  const top = results.slice(0, 3);
  const past = roles.filter((r) => !r.upcoming);
  const next = roles.find((r) => r.upcoming);

  return (
    <div className="grid auto-rows-auto gap-4 md:grid-cols-2 lg:grid-cols-12">
      <Widget title="Headline results" icon={<WorkIcon />} className="lg:col-span-5 lg:row-span-2" i={0}>
        <ul className="flex flex-1 flex-col justify-between gap-5">
          {top.map((r) => (
            <li key={r.what} className="border-t border-rule pt-4 first:border-0 first:pt-0">
              <CountUp text={r.figure} className="t-figure block text-[2.1rem] text-redline" />
              <p className="mt-2 text-[0.95rem] leading-snug">{r.what}</p>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <EvidenceTag type={r.evidence} />
                <span className="t-label">{r.where}</span>
              </p>
            </li>
          ))}
        </ul>
      </Widget>

      <Widget title="F1 aerodynamics, in 3D" icon={<ResearchIcon />} className="min-h-[22rem] lg:col-span-4 lg:row-span-2" i={1}>
        <F1Scene className="relative -mx-2 min-h-[15rem] flex-1 overflow-hidden rounded-[14px]" onOpen={openF1} />
        <Link to="/work/f1-aero" viewTransition className="link mt-2 self-start text-[0.95rem] font-[600]">
          Open the F1 case study
        </Link>
      </Widget>

      <Widget title={`Now, ${status.asOf}`} icon={<AboutIcon />} className="md:col-span-2 lg:col-span-3 lg:row-span-2" i={2}>
        <dl className="flex flex-1 flex-col gap-4">
          {status.items.map((s) => (
            <div key={s.label}>
              <dt className="t-label">{s.label}</dt>
              <dd className="mt-1 text-[0.98rem] leading-snug">{s.text}</dd>
            </div>
          ))}
        </dl>
      </Widget>

      <Widget title="Experience" icon={<ExperienceIcon />} className="lg:col-span-4" i={3}>
        <ol className="relative space-y-3 border-l border-rule-strong pl-4">
          {next && (
            <li className="relative">
              <span aria-hidden="true" className="absolute -left-[1.36rem] top-[0.45rem] size-2.5 rounded-full border-2 border-datum bg-sheet" />
              <p className="text-[0.97rem] font-[640]">{next.org}</p>
              <p className="t-label">
                {next.role}, {next.dates}
              </p>
            </li>
          )}
          {past.map((r) => (
            <li key={r.org + r.dates} className="relative">
              <span aria-hidden="true" className="absolute -left-[1.36rem] top-[0.45rem] size-2.5 rounded-full bg-ink" />
              <p className="text-[0.97rem] font-[640]">{r.org}</p>
              <p className="t-label">
                {r.role}, {r.dates}
              </p>
            </li>
          ))}
        </ol>
        <Link to="/experience" viewTransition className="link mt-4 self-start text-[0.95rem] font-[600]">
          Full experience
        </Link>
      </Widget>

      <Widget title="Toolkit" icon={<WorkIcon />} className="lg:col-span-5" i={4}>
        <div className="space-y-3">
          {skills.map((row) => (
            <div key={row.area}>
              <p className="t-label mb-1.5">{row.area}</p>
              <ul className="flex flex-wrap gap-1.5">
                {row.items.map((it) => (
                  <li key={it.name} title={`Used at: ${it.where}`} className="rounded-full border border-rule bg-sheet/60 px-2.5 py-1 text-[0.82rem] font-[560] [font-stretch:94%]">
                    {shortTool(it.name)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Widget>

      <Widget title="Get in touch" icon={<AboutIcon />} className="lg:col-span-3" i={5}>
        <p className="text-[0.98rem]">{profile.location}</p>
        <a href={`mailto:${profile.email}`} className="link mt-1 self-start break-all text-[0.98rem] font-[600]">
          {profile.email}
        </a>
        <div className="mt-auto flex flex-col gap-2 pt-5">
          <a href={BASE + profile.cvAcademic} target="_blank" rel="noopener" className="btn btn-ink h-10 text-[0.92rem]">
            <DownloadIcon className="size-4" />
            Academic CV
          </a>
          <div className="grid grid-cols-2 gap-2">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-line h-10 text-[0.9rem]">
              LinkedIn
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-line h-10 text-[0.9rem]">
              GitHub
            </a>
          </div>
        </div>
      </Widget>
    </div>
  );
}
