"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface CountUpProps {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
}

const formatNumber = (n: number) =>
  new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(Math.round(n));

export function CountUp({
  value,
  suffix = "",
  duration = 1.25,
  className = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.textContent = `${formatNumber(value)}${suffix}`;
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { current: 0 };
        el.textContent = `${formatNumber(value)}${suffix}`;

        const trigger = ScrollTrigger.create({
          trigger: el,
          start: "top 90%",
          once: true,
          onEnter: () => {
            el.textContent = `0${suffix}`;
            gsap.to(state, {
              current: value,
              duration,
              ease: "power3.out",
              onUpdate: () => {
                if (ref.current) {
                  ref.current.textContent = `${formatNumber(state.current)}${suffix}`;
                }
              },
              onComplete: () => {
                if (ref.current) {
                  ref.current.textContent = `${formatNumber(value)}${suffix}`;
                }
              },
            });
          },
        });

        return () => trigger.kill();
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [value, suffix, duration] }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatNumber(value)}
      {suffix}
    </span>
  );
}
