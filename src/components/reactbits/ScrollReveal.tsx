"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface ScrollRevealProps {
  text: string;
  className?: string;
  baseOpacity?: number;
}

export function ScrollReveal({
  text,
  className = "",
  baseOpacity = 0.22,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;
      const targets = root.querySelectorAll<HTMLElement>("[data-reveal-word]");
      if (!targets.length) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(targets, { opacity: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          targets,
          { opacity: baseOpacity },
          {
            opacity: 1,
            stagger: 0.04,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 85%",
              end: "bottom 58%",
              scrub: 0.55,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [text, baseOpacity] }
  );

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          data-reveal-word
          className="inline-block will-change-[opacity]"
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </p>
  );
}
