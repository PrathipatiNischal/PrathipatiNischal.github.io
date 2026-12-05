import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL;

// A project image served as two WebP widths.
export function Picture({ src, alt, className, sizes = "(min-width: 1024px) 50vw, 100vw", eager = false }: { src: string; alt: string; className?: string; sizes?: string; eager?: boolean }) {
  return (
    <img
      src={`${BASE}${src}-1600.webp`}
      srcSet={`${BASE}${src}-800.webp 800w, ${BASE}${src}-1600.webp 1600w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("block", className)}
    />
  );
}
