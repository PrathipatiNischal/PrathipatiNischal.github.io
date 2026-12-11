import { evidenceInfo, type Evidence } from "@/data/content";
import { cn } from "@/lib/utils";

// Evidence is encoded like line types on a drawing, not by colour:
// test = solid, reported = half-filled, simulated = hatched, calculated = dashed outline.
export function EvidenceMark({ type, className }: { type: Evidence; className?: string }) {
  const common = { width: 12, height: 12, viewBox: "0 0 12 12", "aria-hidden": true as const, className: cn("shrink-0", className) };
  switch (type) {
    case "test":
      return (
        <svg {...common}>
          <rect x="1" y="1" width="10" height="10" fill="currentColor" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case "work":
      return (
        <svg {...common}>
          <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M1 11 L11 1 L11 11 Z" fill="currentColor" />
        </svg>
      );
    case "sim":
      return (
        <svg {...common}>
          <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M1 5 L5 1 M1 9 L9 1 M3 11 L11 3 M7 11 L11 7" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      );
    case "calc":
      return (
        <svg {...common}>
          <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.2 1.6" />
        </svg>
      );
  }
}

export function EvidenceTag({ type, className }: { type: Evidence; className?: string }) {
  const info = evidenceInfo[type];
  return (
    <span className={cn("t-label inline-flex items-center gap-1.5", className)} title={info.explain}>
      <EvidenceMark type={type} />
      {info.short}
    </span>
  );
}

export function EvidenceLegend({ className, ...rest }: { className?: string; "data-reveal"?: boolean }) {
  return (
    <dl className={cn("grid gap-x-8 gap-y-3 sm:grid-cols-2", className)} {...rest}>
      {(Object.keys(evidenceInfo) as Evidence[]).map((k) => (
        <div key={k} className="flex gap-3">
          <dt className="pt-[0.2rem] text-ink">
            <EvidenceMark type={k} className="size-4" />
            <span className="sr-only">{evidenceInfo[k].label}</span>
          </dt>
          <dd className="text-[0.95rem] leading-snug">
            <span className="font-[620]">{evidenceInfo[k].label}.</span>{" "}
            <span className="text-graphite">{evidenceInfo[k].explain}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
