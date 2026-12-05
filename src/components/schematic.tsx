import { illustrations } from "@/data/illustrations";
import { cn } from "@/lib/utils";

export function Schematic({
  id,
  className,
  caption = true,
  quiet = false,
}: {
  id: string;
  className?: string;
  caption?: boolean;
  quiet?: boolean;
}) {
  const item = illustrations[id];
  if (!item) return null;
  return (
    <figure className={cn("m-0", className)}>
      <div
        className={cn("schematic", quiet && "schematic-quiet")}
        aria-hidden={quiet || undefined}
        dangerouslySetInnerHTML={{ __html: item.svg }}
      />
      {caption && !quiet && <figcaption className="mt-3 text-sm text-graphite">{item.caption}</figcaption>}
    </figure>
  );
}
