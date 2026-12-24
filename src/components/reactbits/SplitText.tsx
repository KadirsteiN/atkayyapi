"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface SplitTextProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "p";
  delay?: number;
}

export function SplitText({
  text,
  className = "",
  as: Tag = "h1",
  delay = 0.08,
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

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          wordNodes,
          { yPercent: 108, opacity: 0.01 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.82,
            delay,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          wordNodes,
          { yPercent: 80, opacity: 0.01 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.52,
            delay: Math.min(delay, 0.04),
            stagger: 0.03,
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
      ref={containerRef as React.RefObject<never>}
      className={className}
      aria-label={text}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-top pb-[0.06em] -mb-[0.06em]"
          aria-hidden="true"
        >
          <span
            data-split-word
            className="inline-block will-change-transform"
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}
