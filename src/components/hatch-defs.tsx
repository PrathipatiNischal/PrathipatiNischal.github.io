export function HatchDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="np-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--sheet)" />
          <path d="M0 0 V6" stroke="var(--rule-strong)" strokeWidth="1.4" />
        </pattern>
      </defs>
    </svg>
  );
}
