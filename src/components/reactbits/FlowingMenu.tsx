"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Plus, Minus } from "lucide-react";
import type { DepartmentItem } from "@/types/content";
import { ArchitecturalFallback, getDepartmentVariant } from "@/components/shared/ArchitecturalFallback";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface FlowingMenuProps {
  items: DepartmentItem[];
}

function getClosestEdge(
  clientX: number,
  clientY: number,
  rect: DOMRect
): "top" | "bottom" {
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const topDist = (x - rect.width / 2) ** 2 + y ** 2;
  const bottomDist = (x - rect.width / 2) ** 2 + (y - rect.height) ** 2;
  return topDist < bottomDist ? "top" : "bottom";
}

function DepartmentThumb({
  imageUrl,
  title,
  code,
  className = "",
}: {
  imageUrl: string;
  title: string;
  code: string;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);

  if (!imageUrl || errored) {
    return (
      <ArchitecturalFallback
        variant={getDepartmentVariant(code, title)}
        label={code}
        className={className}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl}
      alt={title ? `${title} — Atkay Yapı Darıca Reyonu` : ""}
      width={320}
      height={200}
      loading="lazy"
      onError={() => setErrored(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

function FlowingMenuRow({
  item,
  isExpanded,
  onToggle,
}: {
  item: DepartmentItem;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const isExpandedRef = useRef(isExpanded);

  useEffect(() => {
    isExpandedRef.current = isExpanded;
    if (isExpanded && overlayRef.current && innerRef.current) {
      gsap.killTweensOf([overlayRef.current, innerRef.current]);
      gsap.set(overlayRef.current, { yPercent: -101 });
      gsap.set(innerRef.current, { yPercent: 101 });
    }
  }, [isExpanded]);

  const slideIn = useCallback((edge: "top" | "bottom") => {
    const overlay = overlayRef.current;
    const inner = innerRef.current;
    if (!overlay || !inner) return;
    gsap.killTweensOf([overlay, inner]);
    gsap
      .timeline({ defaults: { duration: 0.4, ease: "power3.out" } })
      .set(overlay, { yPercent: edge === "top" ? -101 : 101 })
      .set(inner, { yPercent: edge === "top" ? 101 : -101 })
      .to([overlay, inner], { yPercent: 0 }, 0);
  }, []);

  const slideOut = useCallback((edge: "top" | "bottom") => {
    const overlay = overlayRef.current;
    const inner = innerRef.current;
    if (!overlay || !inner) return;
    gsap.killTweensOf([overlay, inner]);
    gsap
      .timeline({ defaults: { duration: 0.34, ease: "power3.out" } })
      .to(overlay, { yPercent: edge === "top" ? -101 : 101 }, 0)
      .to(inner, { yPercent: edge === "top" ? 101 : -101 }, 0);
  }, []);

  const canHoverFlow = useCallback(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(min-width: 768px)").matches &&
      window.matchMedia("(hover: hover)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  useGSAP(
    () => {
      const row = rowRef.current;
      const overlay = overlayRef.current;
      const inner = innerRef.current;
      if (!row || !overlay || !inner) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(overlay, { yPercent: -101 });
        gsap.set(inner, { yPercent: 101 });
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        const trigger = ScrollTrigger.create({
          trigger: row,
          start: "top 64%",
          end: "bottom 36%",
          onEnter: () => {
            if (!isExpandedRef.current) slideIn("bottom");
          },
          onLeave: () => {
            slideOut("top");
          },
          onEnterBack: () => {
            if (!isExpandedRef.current) slideIn("top");
          },
          onLeaveBack: () => {
            slideOut("bottom");
          },
        });

        return () => {
          trigger.kill();
          gsap.killTweensOf([overlay, inner]);
          gsap.set(overlay, { yPercent: -101 });
          gsap.set(inner, { yPercent: 101 });
        };
      });

      return () => mm.revert();
    },
    { scope: rowRef, dependencies: [slideIn, slideOut] }
  );

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverFlow() || !rowRef.current || isExpanded) return;
    const edge = getClosestEdge(e.clientX, e.clientY, rowRef.current.getBoundingClientRect());
    slideIn(edge);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverFlow() || !rowRef.current) return;
    const edge = getClosestEdge(e.clientX, e.clientY, rowRef.current.getBoundingClientRect());
    slideOut(edge);
  };

  const handleClick = () => {
    if (overlayRef.current && innerRef.current) {
      gsap.killTweensOf([overlayRef.current, innerRef.current]);
      gsap.set(overlayRef.current, { yPercent: -101 });
      gsap.set(innerRef.current, { yPercent: 101 });
    }
    onToggle();
  };

  return (
    <div className="border-b border-[#DCDAD3] first:border-t">
      <div
        ref={rowRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative overflow-hidden bg-[#F4F3EF]"
      >
        {/* Base clickable row */}
        <h3 className="m-0">
          <button
            type="button"
            onClick={handleClick}
            aria-expanded={isExpanded}
            className="relative z-10 flex w-full items-center justify-between gap-4 px-4 py-6 text-left transition-colors duration-200 md:px-6 md:py-8 cursor-pointer"
          >
            <div className="flex min-w-0 items-baseline gap-4 md:gap-8">
              <span className="font-mono text-[13px] tabular-nums text-[#6E7175] shrink-0">
                {item.code}
              </span>
              <div className="min-w-0">
                <span className="block font-display text-xl font-medium tracking-[-0.02em] text-[#161719] md:text-3xl">
                  {item.title}
                </span>
                <span className="mt-1 hidden text-sm text-[#4F5256] lg:block">
                  {item.summary}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-4 md:gap-6">
              <span className="hidden font-mono text-xs tabular-nums text-[#6E7175] sm:inline">
                {item.tags.length} alt grup
              </span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-[6px] border transition-colors duration-200 ${
                  isExpanded
                    ? "border-[#1B1C1E] bg-[#1B1C1E] text-[#F4F3EF]"
                    : "border-[#DCDAD3] bg-[#FAF9F6] text-[#161719]"
                }`}
                aria-hidden="true"
              >
                {isExpanded ? (
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                )}
              </span>
            </div>
          </button>
        </h3>

        {/* Direction-aware flowing overlay (desktop hover + mobile scroll) */}
        <div
          ref={overlayRef}
          data-flowing-overlay
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 block overflow-hidden bg-[#1B1C1E] text-[#F4F3EF]"
          style={{ transform: "translateY(-101%)" }}
        >
          <div
            ref={innerRef}
            className="flex h-full w-full items-center overflow-hidden"
            style={{ transform: "translateY(101%)" }}
          >
            <div className="flowing-ribbon-track flex items-center gap-8 px-4 md:gap-10 md:px-6">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center gap-5 md:gap-8">
                  <span className="font-mono text-xs tabular-nums text-[#D95D24]">
                    {item.code}
                  </span>
                  <span className="font-display text-lg font-medium tracking-[-0.02em] text-[#F4F3EF] whitespace-nowrap md:text-2xl">
                    {item.title}
                  </span>
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-[4px] border border-[#F4F3EF]/15 md:h-14 md:w-24">
                    <DepartmentThumb
                      imageUrl={item.imageUrl}
                      title={item.title}
                      code={item.code}
                    />
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.tags.slice(0, 4).map((tag) => (
                      <span
                        key={`${dup}-${tag}`}
                        className="rounded-[4px] border border-[#F4F3EF]/20 px-2.5 py-1 text-xs text-[#E4E2DC] whitespace-nowrap"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pinned detail panel (always rendered in SSR HTML for crawlers) */}
      <div
        aria-hidden={!isExpanded}
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-[#DCDAD3] bg-[#FAF9F6] px-4 py-6 md:px-6 md:py-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
              <div className="md:col-span-4 lg:col-span-3">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[6px] border border-[#DCDAD3] bg-[#ECEAE3]">
                  <DepartmentThumb
                    imageUrl={item.imageUrl}
                    title={item.title}
                    code={item.code}
                  />
                </div>
              </div>
              <div className="md:col-span-8 lg:col-span-9">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs tabular-nums text-[#B84714]">
                    Reyon {item.code}
                  </span>
                  <span className="h-px flex-1 bg-[#DCDAD3]" />
                </div>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#4F5256]">
                  {item.summary}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-[4px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 py-1.5 text-[13px] text-[#161719]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FlowingMenu({ items }: FlowingMenuProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const handleSelect = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      const targetId = customEvent.detail;
      if (typeof targetId === "string" && items.some((item) => item.id === targetId)) {
        setExpandedId(targetId);
      }
    };

    window.addEventListener("atkay:select-department", handleSelect);
    return () => window.removeEventListener("atkay:select-department", handleSelect);
  }, [items]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [expandedId]);

  if (!items.length) {
    return (
      <div className="rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] p-8 text-sm text-[#6E7175]">
        Henüz aktif reyon tanımlanmamış
      </div>
    );
  }

  return (
    <div className="w-full">
      {items.map((item) => (
        <FlowingMenuRow
          key={item.id}
          item={item}
          isExpanded={expandedId === item.id}
          onToggle={() =>
            setExpandedId((prev) => (prev === item.id ? null : item.id))
          }
        />
      ))}
    </div>
  );
}
