import type { Photo } from "@/data/cases";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL;

function sources(p: { src?: string; urls?: Photo["urls"] }) {
  if (p.urls) return { w800: p.urls.w800, w1600: p.urls.w1600 };
  return { w800: `${BASE}${p.src}-800.webp`, w1600: `${BASE}${p.src}-1600.webp` };
}

// A project image (two WebP widths under public/media) or a representative stock photo.
export function Picture({
  src,
  urls,
  alt,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  eager = false,
}: {
  src?: string;
  urls?: Photo["urls"];
  alt: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
}) {
  const s = sources({ src, urls });
  return (
    <img
      src={s.w1600}
      srcSet={`${s.w800} 960w, ${s.w1600} 1920w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      className={cn("block", className)}
    />
  );
}

// "Representative photo" credit line for stock images.
export function PhotoCredit({ photo, className }: { photo: Photo; className?: string }) {
  if (!photo.credit) return <p className={className}>{photo.caption ?? `${photo.alt}, from the project presentation.`}</p>;
  const c = photo.credit;
  return (
    <p className={className}>
      Representative photo, not from this project: {photo.alt}. Photo:{" "}
      <a className="link" href={c.page} target="_blank" rel="noopener noreferrer">
        {c.author}
      </a>
      ,{" "}
      {c.licenseUrl ? (
        <a className="link" href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
          {c.license}
        </a>
      ) : (
        c.license
      )}
      , via Wikimedia Commons.
    </p>
  );
}

// Cover image classes: photos fill the frame; project figures sit whole on a white sheet.
export function coverFit(photo: Photo) {
  return photo.fit === "contain" ? "object-contain bg-white p-[4%]" : "object-cover";
}
