import { Check } from "lucide-react";
import type { SiteContent } from "@/types/content";
import { ScrollReveal } from "@/components/reactbits/ScrollReveal";
import { CountUp } from "@/components/reactbits/CountUp";

interface AboutSectionProps {
  about: SiteContent["about"];
}

export function AboutSection({ about }: AboutSectionProps) {
  return (
    <section id="hakkimizda" aria-labelledby="hakkimizda-heading" className="border-b border-[#DCDAD3] bg-[#F4F3EF]">
      <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-6 md:py-24 lg:px-8">
        <div className="flex items-center gap-3 font-mono text-xs text-[#6E7175]">
          <span className="tabular-nums text-[#B84714]">01</span>
          <span className="h-px w-8 bg-[#DCDAD3]" aria-hidden="true" />
          <h2 id="hakkimizda-heading" className="font-mono text-xs font-normal text-[#6E7175]">
            {about.title}
          </h2>
        </div>

        <div className="mt-8 max-w-4xl">
          <ScrollReveal
            text={about.manifesto}
            className="font-display text-[24px] font-normal leading-[1.35] tracking-[-0.02em] text-[#161719] sm:text-[30px] lg:text-[36px]"
          />
        </div>

        {/* Two clean hairline columns: individual & professional */}
        <div className="mt-14 grid grid-cols-1 border-t border-l border-[#DCDAD3] md:grid-cols-2">
          {[about.individual, about.professional].map((block, idx) => (
            <div
              key={block.title}
              className="border-r border-b border-[#DCDAD3] bg-[#FAF9F6] p-6 md:p-8 lg:p-10"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-[#6E7175]">
                  {block.subtitle}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#B84714]">
                  {idx === 0 ? "Bireysel" : "Profesyonel"}
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-medium tracking-[-0.02em] text-[#161719]">
                {block.title}
              </h3>
              <p className="mt-3 max-w-lg text-[15px] leading-[1.6] text-[#4F5256]">
                {block.description}
              </p>
              <ul className="mt-6 space-y-2.5 border-t border-[#DCDAD3] pt-5">
                {block.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-[14px] text-[#161719]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#B84714]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Scale metrics (CountUp) */}
        {about.stats.length > 0 ? (
          <div className="mt-12 grid grid-cols-2 border-t border-l border-[#DCDAD3] lg:grid-cols-4">
            {about.stats.map((stat) => (
              <div
                key={stat.id}
                className="border-r border-b border-[#DCDAD3] bg-[#F4F3EF] px-5 py-6 md:px-7 md:py-8"
              >
                <div className="font-display text-3xl font-medium leading-none tracking-[-0.03em] text-[#161719] md:text-[42px]">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-3 text-[14px] font-medium text-[#161719]">
                  {stat.label}
                </p>
                {stat.note ? (
                  <p className="mt-1 font-mono text-[11px] text-[#6E7175]">
                    {stat.note}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
