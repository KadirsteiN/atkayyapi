"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Maximize2, X } from "lucide-react";
import type { GalleryAspect, GalleryItem } from "@/types/content";
import { ArchitecturalFallback, getGalleryVariant } from "@/components/shared/ArchitecturalFallback";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface MasonryProps {
  items: GalleryItem[];
}

const ASPECT_CLASS: Record<GalleryAspect, string> = {
  wide: "aspect-[16/10]",
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  tall: "aspect-[3/4]",
};

function MasonryVisual({
  item,
  index,
}: {
  item: GalleryItem;
  index: number;
}) {
  const [errored, setErrored] = useState(false);

  if (!item.imageUrl || errored) {
    return (
      <ArchitecturalFallback
        variant={getGalleryVariant(item.title, index)}
        label={String(index + 1).padStart(2, "0")}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.imageUrl}
      alt={item.title}
      onError={() => setErrored(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function Masonry({ items }: MasonryProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useGSAP(
    () => {
      const root = gridRef.current;
      if (!root) return;
      const cards = root.querySelectorAll<HTMLElement>("[data-masonry-card]");
      if (!cards.length) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(cards, { opacity: 1, y: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: root,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: gridRef, dependencies: [items.length] }
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      if (e.key === "ArrowLeft") setActiveIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div
        ref={gridRef}
        className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4"
      >
        {items.map((item, idx) => (
          <figure
            key={item.id}
            data-masonry-card
            className="break-inside-avoid overflow-hidden rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6]"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative block w-full text-left cursor-pointer"
              aria-label={`${item.title} görselini büyüt`}
            >
              <div className={`relative w-full overflow-hidden bg-[#ECEAE3] ${ASPECT_CLASS[item.aspect] ?? "aspect-square"}`}>
                <MasonryVisual item={item} index={idx} />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#F4F3EF]/30 bg-[#1B1C1E]/80 text-[#F4F3EF] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
              </div>
              <figcaption className="flex items-start justify-between gap-3 border-t border-[#DCDAD3] px-4 py-3">
                <div className="min-w-0">
                  <span className="block text-[14px] font-medium text-[#161719]">
                    {item.title}
                  </span>
                  {item.caption ? (
                    <span className="mt-0.5 block text-[13px] text-[#6E7175]">
                      {item.caption}
                    </span>
                  ) : null}
                </div>
                <span className="font-mono text-xs tabular-nums text-[#6E7175] shrink-0 pt-0.5">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </figcaption>
            </button>
          </figure>
        ))}
      </div>

      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161719]/90 p-4 md:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-[8px] border border-[#F4F3EF]/15 bg-[#1B1C1E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F4F3EF]/10 px-4 py-3 md:px-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-[#D95D24]">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </span>
                <span className="text-sm font-medium text-[#F4F3EF]">{activeItem.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Görseli kapat"
                className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#F4F3EF]/20 text-[#F4F3EF] transition-colors duration-150 hover:bg-[#F4F3EF]/10 cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="max-h-[75vh] w-full overflow-hidden bg-[#141517]">
              <div className={`mx-auto max-h-[72vh] w-full ${activeItem.aspect === "portrait" || activeItem.aspect === "tall" ? "max-w-lg aspect-[4/5]" : "aspect-[16/10]"}`}>
                <MasonryVisual item={activeItem} index={activeIndex} />
              </div>
            </div>
            {activeItem.caption ? (
              <div className="border-t border-[#F4F3EF]/10 px-4 py-3 text-sm text-[#DCDAD3] md:px-6">
                {activeItem.caption}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
