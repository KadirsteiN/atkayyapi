"use client";

import { Fragment, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface SplitTextProps {
  text: string;
  id?: string;
  className?: string;
  as?: "h1" | "h2" | "p";
  delay?: number;
}

export function SplitText({
  text,
  id,
  className = "",
  as: Tag = "h1",
  delay = 0.04,
}: SplitTextProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;
      const wordNodes = root.querySelectorAll<HTMLElement>("[data-split-word]");
      if (!wordNodes.length) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(wordNodes, { yPercent: 0, opacity: 1 });
      });

      // Keep opacity at 1 for immediate SSR/LCP readability; animate only a subtle transform
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          wordNodes,
          { yPercent: 32 },
          {
            yPercent: 0,
            duration: 0.56,
            delay,
            stagger: 0.03,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          wordNodes,
          { yPercent: 24 },
          {
            yPercent: 0,
            duration: 0.38,
            delay: 0,
            stagger: 0.02,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [text, delay] }
  );

  return (
    <Tag
      id={id}
      ref={containerRef as React.RefObject<never>}
      className={className}
    >
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden align-top pb-[0.06em] -mb-[0.06em]">
            <span data-split-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
