// A few hand-drawn icons in the same 1.5 px line weight as the schematics.
import type { SVGProps } from "react";

const base = (p: SVGProps<SVGSVGElement>) => ({
  width: 20,
  height: 20,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
  ...p,
});

export const SearchIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <circle cx="8.5" cy="8.5" r="5.5" />
    <path d="M12.6 12.6 17 17" />
  </svg>
);
export const MenuIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M3 6h14M3 10h14M3 14h14" />
  </svg>
);
export const CloseIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M5 5l10 10M15 5 5 15" />
  </svg>
);
export const ChevronLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M12 4 6 10l6 6" />
  </svg>
);
export const ChevronRight = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="m8 4 6 6-6 6" />
  </svg>
);
export const DownloadIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M10 3v10M6 9l4 4 4-4M4 16h12" />
  </svg>
);
export const ExpandIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M11 3h6v6M9 17H3v-6M17 3l-6 6M3 17l6-6" />
  </svg>
);
// Theme icon: a drafting set-square (light) or a rolled blueprint (dark).
export const SetSquareIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M3 17V3l14 14H3Z" />
    <path d="M6.5 13.5V10l3.5 3.5H6.5Z" />
  </svg>
);
export const BlueprintIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <rect x="3" y="4" width="14" height="12" rx="1" />
    <path d="M3 8h14M7 4v12M11 11h3M11 13.5h4" />
  </svg>
);

// Dock icons, drawn in the same line weight.
export const HomeIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M3 9.2 10 3.5l7 5.7" />
    <path d="M5 8v8.5h10V8" />
    <path d="M8.5 16.5v-4.5h3v4.5" />
  </svg>
);
export const WorkIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <rect x="3" y="5.5" width="11" height="11" rx="1" />
    <path d="M6 3.5h11v11" />
    <path d="M5.5 13 8 10l2 2 2.5-3.5" />
  </svg>
);
export const ExperienceIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <rect x="2.5" y="6" width="15" height="10.5" rx="1.5" />
    <path d="M7 6V4.2c0-.4.3-.7.7-.7h4.6c.4 0 .7.3.7.7V6" />
    <path d="M2.5 10.5h15" />
  </svg>
);
export const ResearchIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <circle cx="10" cy="10" r="2.6" />
    <path d="M2.5 6.5c3 0 4.5 1.2 5.2 2.2M2.5 13.5c3 0 4.5-1.2 5.2-2.2M17.5 6.5c-3 0-4.5 1.2-5.2 2.2M17.5 13.5c-3 0-4.5-1.2-5.2-2.2M2.5 10h4.9M12.6 10h4.9" />
  </svg>
);
export const AboutIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <circle cx="10" cy="7" r="3.2" />
    <path d="M3.8 17c.8-3.2 3.3-5 6.2-5s5.4 1.8 6.2 5" />
  </svg>
);
export const MinimiseIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M4 10h12" />
  </svg>
);
export const MaximiseIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M12 3h5v5M8 17H3v-5" />
  </svg>
);
export const WindowIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <rect x="2.5" y="3.5" width="15" height="13" rx="1.5" />
    <path d="M2.5 7h15M5 5.25h.01M7 5.25h.01" />
  </svg>
);
