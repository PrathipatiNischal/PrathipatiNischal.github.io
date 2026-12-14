// The F1 concept in its livery, turning in a short looping video. Muted, plays only while on
// screen, pausable, and a still frame under reduced motion. A click on the picture opens the case.
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL;
const SRC = `${BASE}media/f1-aero/livery-turn.mp4`;
const POSTER = `${BASE}media/f1-aero/livery-turn-poster.webp`;

type Props = { className?: string; onOpen?: () => void };

export function F1Video({ className, onOpen }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPaused(true);
      return;
    }
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !pausedRef.current) v.play().catch(() => setPaused(true));
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      setPaused(false);
      v.play().catch(() => setPaused(true));
    } else {
      setPaused(true);
      v.pause();
    }
  };

  return (
    <>
      <div className={cn("flex items-center", className)}>
        <div className="relative w-full overflow-hidden rounded-[10px] bg-film">
          <video
            ref={ref}
            className="block aspect-video w-full cursor-pointer object-cover"
            src={SRC}
            poster={POSTER}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="The F1 concept in a navy and white livery turning in a pit lane. Illustration made with an AI video tool."
            onClick={onOpen}
          />
          <span className="t-label pointer-events-none absolute left-2.5 top-2.5 rounded-[3px] bg-film/85 px-2 py-0.5 text-[0.72rem] text-graphite backdrop-blur-sm">
            Illustration
          </span>
          <button
            type="button"
            onClick={toggle}
            aria-label={paused ? "Play the video" : "Pause the video"}
            className="absolute bottom-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-full bg-film/85 text-ink backdrop-blur-sm hover:bg-film focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-datum"
          >
            {paused ? (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      </div>
      <p className="mt-3 text-[0.88rem] leading-snug text-graphite">My concept's body in a stylised livery, animated with an AI video tool.</p>
    </>
  );
}
