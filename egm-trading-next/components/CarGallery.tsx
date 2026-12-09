"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cx } from "@/lib/ui";
import { ChevronLeft, ChevronRight } from "./ui/icons";

const arrow =
  "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center bg-paper/90 text-ink transition-opacity disabled:opacity-35";

export function CarGallery({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const n = images.length;

  const go = (d: number) => {
    const el = track.current;
    if (!el) return;
    const i = Math.max(0, Math.min(n - 1, idx + d));
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== idx) setIdx(i);
  };

  return (
    <div className="relative aspect-[4/3] overflow-hidden border border-line">
      <div
        ref={track}
        onScroll={onScroll}
        className="flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-roledescription="carousel"
        aria-label={`${name} photos`}
      >
        {images.map((src, i) => (
          <div key={src} className="relative h-full flex-[0_0_100%] snap-start snap-always">
            <Image
              src={src}
              alt={`${name}, photo ${i + 1} of ${n}`}
              fill
              sizes="(min-width:1024px) 720px, 100vw"
              className="select-none object-cover"
              draggable={false}
              priority={i === 0}
            />
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <span className="absolute left-2.5 top-2.5 bg-steel-900/80 px-2 py-1 text-xs font-semibold tabular-nums tracking-[0.06em] text-paper">
            {idx + 1} / {n}
          </span>
          <button type="button" onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous photo" className={cx(arrow, "left-1.5")}>
            <ChevronLeft />
          </button>
          <button type="button" onClick={() => go(1)} disabled={idx === n - 1} aria-label="Next photo" className={cx(arrow, "right-1.5")}>
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  );
}
