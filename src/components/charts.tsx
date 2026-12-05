import { EvidenceTag } from "@/components/evidence";
import type { Evidence } from "@/data/content";

type Row = { label: string; value: number; display: string; detail?: string };

// Horizontal bars drawn like dimension lines: a thin track, a solid bar from zero,
// and the value at the end. Zero-based so lengths stay honest.
export function DimensionBars({
  title,
  rows,
  max,
  ticks,
  axisLabel,
  evidence,
  note,
}: {
  title: string;
  rows: Row[];
  max: number;
  ticks: number[];
  axisLabel: string;
  evidence: Evidence;
  note?: string;
}) {
  return (
    <figure className="m-0">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="t-h3">{title}</span>
        <EvidenceTag type={evidence} />
      </figcaption>
      <div className="mt-6 space-y-6">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-[600]">{r.label}</span>
              {r.detail && <span className="num text-[0.92rem] text-graphite">{r.detail}</span>}
            </div>
            <div className="relative mt-2.5 h-7">
              <div className="absolute inset-x-0 top-1/2 h-px bg-rule-strong" />
              <div
                className="absolute left-0 top-1/2 h-[9px] -translate-y-1/2 bg-ink"
                style={{ width: `${(r.value / max) * 100}%` }}
                role="img"
                aria-label={`${r.label}: ${r.display}`}
              />
              <div className="absolute top-0 h-7 w-px bg-redline" style={{ left: `${(r.value / max) * 100}%` }} />
              {r.value / max > 0.8 ? (
                <span
                  className="t-figure absolute bottom-full mb-0.5 -translate-x-full pr-2 text-[1.15rem] text-redline"
                  style={{ left: `${(r.value / max) * 100}%` }}
                >
                  {r.display}
                </span>
              ) : (
                <span
                  className="t-figure absolute top-1/2 -translate-y-1/2 pl-2 text-[1.15rem] text-redline"
                  style={{ left: `${(r.value / max) * 100}%` }}
                >
                  {r.display}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="relative mt-4 h-6 border-t border-ink">
        {ticks.map((t) => (
          <span key={t} className="num absolute top-0 -translate-x-1/2 pt-1 text-[0.78rem] text-graphite" style={{ left: `${(t / max) * 100}%` }}>
            <span className="absolute -top-px left-1/2 h-1.5 w-px -translate-x-1/2 bg-ink" />
            {t}%
          </span>
        ))}
      </div>
      <p className="t-label mt-2 text-right">{axisLabel}</p>
      {note && <p className="mt-4 text-[0.92rem] text-graphite">{note}</p>}
    </figure>
  );
}

export const DetonationChart = () => (
  <DimensionBars
    title="Deviation from the Chapman–Jouguet reference"
    evidence="sim"
    max={5}
    ticks={[0, 1, 2, 3, 4, 5]}
    axisLabel="Deviation from reference, %"
    rows={[
      { label: "Detonation velocity", value: 2.85, display: "2.85%", detail: "1912 m/s simulated, 1968 m/s reference" },
      { label: "CJ pressure", value: 4.43, display: "4.43%", detail: "1.51 MPa simulated, 1.58 MPa reference" },
    ]}
    note="Stoichiometric hydrogen–air at 1 atm and 298 K, against NASA CEA and the Caltech detonation database. Pressure is the weaker match; a mesh-independence study comes next."
  />
);

export const SuspensionChart = () => (
  <DimensionBars
    title="Active suspension against a passive one"
    evidence="sim"
    max={40}
    ticks={[0, 10, 20, 30, 40]}
    axisLabel="Improvement over passive suspension, %"
    rows={[
      { label: "Stability index", value: 15, display: "15%", detail: "higher" },
      { label: "Passenger-seat RMS acceleration", value: 21, display: "21%", detail: "lower, at nominal stiffness" },
      { label: "Peak seat displacement", value: 37, display: "37%", detail: "lower, at nominal stiffness" },
    ]}
    note="Three-mass quarter-car model with a PID-controlled actuator and Pacejka tyre forces, in MATLAB and Simulink. Modelled, not measured."
  />
);
