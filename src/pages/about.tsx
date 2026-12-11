import { DownloadIcon } from "@/components/icons";
import { certifications, languages, profile, skills } from "@/data/content";
import { usePageMeta } from "@/lib/meta";

const BASE = import.meta.env.BASE_URL;

export default function About() {
  usePageMeta("About", "Background, skills, languages, certifications and CV downloads for Nischal Prathipati, mechanical engineer.");

  return (
    <div className="wrap pt-10 md:pt-14">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div>
          <h1 className="t-title">About</h1>
          <p className="t-lead mt-5 text-ink">{profile.intro}</p>
          <div className="mt-6 max-w-[66ch] space-y-4">
            {profile.summary.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        <aside id="cv" className="self-start scroll-mt-28">
          <div className="border-[1.5px] border-ink bg-sheet">
            <h2 className="t-label border-b border-ink px-5 py-3 text-ink">Download a CV</h2>
            <a href={BASE + profile.cvAcademic} target="_blank" rel="noopener" className="group flex items-center justify-between gap-4 border-b border-rule px-5 py-5 transition-colors hover:bg-sheet-2">
              <span>
                <span className="block font-[660] group-hover:text-redline">Academic CV</span>
                <span className="mt-1 block text-[0.92rem] text-graphite">Three pages. Research projects first, for PhD applications.</span>
              </span>
              <DownloadIcon className="shrink-0" />
            </a>
            <a href={BASE + profile.cvIndustry} target="_blank" rel="noopener" className="group flex items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-sheet-2">
              <span>
                <span className="block font-[660] group-hover:text-redline">Industry CV</span>
                <span className="mt-1 block text-[0.92rem] text-graphite">Design, GD&T, FEA and DFM roles.</span>
              </span>
              <DownloadIcon className="shrink-0" />
            </a>
          </div>
          <dl className="mt-6 grid grid-cols-[6rem_1fr] gap-x-4 gap-y-3 text-[0.97rem]">
            <dt className="t-label pt-0.5">Email</dt>
            <dd>
              <a className="link" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </dd>
            <dt className="t-label pt-0.5">LinkedIn</dt>
            <dd>
              <a className="link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                nischalprathipati
              </a>
            </dd>
            <dt className="t-label pt-0.5">GitHub</dt>
            <dd>
              <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">
                PrathipatiNischal
              </a>
            </dd>
            <dt className="t-label pt-0.5">Based in</dt>
            <dd>{profile.location}</dd>
          </dl>
        </aside>
      </div>

      <section className="mt-20" aria-labelledby="skills-title">
        <h2 id="skills-title" className="t-h2">
          Skills, and where I used them
        </h2>
        <div className="mt-8 border-t border-ink">
          {skills.map((row) => (
            <div key={row.area} className="grid gap-3 border-b border-rule py-6 md:grid-cols-[14rem_1fr] md:gap-10">
              <h3 className="t-h3">{row.area}</h3>
              <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
                {row.items.map((it) => (
                  <li key={it.name}>
                    <span className="block font-[560] leading-snug">{it.name}</span>
                    <span className="t-label mt-0.5 block">{it.where}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-12 md:grid-cols-2" aria-label="Languages and certifications">
        <div>
          <h2 className="t-h2">Languages</h2>
          <ul className="mt-6 divide-y divide-rule border-y border-rule">
            {languages.map((l) => (
              <li key={l.name} className="flex justify-between gap-4 py-3.5">
                <span className="font-[600]">{l.name}</span>
                <span className="text-graphite">{l.level}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="t-h2">Certifications</h2>
          <ul className="mt-6 divide-y divide-rule border-y border-rule">
            {certifications.map((c) => (
              <li key={c} className="py-3.5 leading-snug">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
