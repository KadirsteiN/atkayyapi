"use client";

import { ArrowUpRight, Clock, MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import type { SiteContent } from "@/types/content";
import { sanitizeGoogleMapsLink } from "@/lib/maps";
import { formatPhoneHref, formatWhatsAppHref } from "@/lib/store-hours";
import { SplitText } from "@/components/reactbits/SplitText";
import { Magnet } from "@/components/reactbits/Magnet";
import { StoreStatusBadge } from "@/components/shared/StoreStatusBadge";

interface HeroSectionProps {
  hero: SiteContent["hero"];
  general: SiteContent["general"];
}

function getHoursSummaryLines(
  workingHours: SiteContent["general"]["workingHours"]
): { primary: string; secondary: string } {
  const openWeekdays = workingHours.filter((d) => d.dayIndex <= 6 && !d.closed);
  const sunday = workingHours.find((d) => d.dayIndex === 7);

  let primary = "Kapalı";
  if (openWeekdays.length > 0) {
    const first = openWeekdays[0];
    const uniform = openWeekdays.every(
      (d) => d.open === first.open && d.close === first.close
    );
    primary = uniform
      ? `Pzt–Cmt ${first.open}–${first.close}`
      : `${first.day} ${first.open}–${first.close}`;
  }

  let secondary = "Pazar kapalı";
  if (sunday && !sunday.closed) {
    secondary = `Pazar ${sunday.open}–${sunday.close}`;
  }

  return { primary, secondary };
}

export function HeroSection({ hero, general }: HeroSectionProps) {
  const whatsappUrl = formatWhatsAppHref(general.whatsappNumber, general.whatsappMessage);
  const mapsHref = sanitizeGoogleMapsLink(general.googleMapsUrl, general.latitude, general.longitude);
  const hours = getHoursSummaryLines(general.workingHours);
  const primaryAccessNote =
    general.accessNotes[0] || `${general.district} / ${general.city} doğrudan mağaza teslimatı`;

  return (
    <section id="ust" aria-labelledby="hero-heading" className="border-b border-[#DCDAD3] bg-[#F4F3EF]">
      <div className="mx-auto max-w-[1440px] px-4 pt-8 pb-12 md:px-6 md:pt-10 md:pb-16 lg:px-8 lg:pt-12 lg:pb-20">
        {/* Top utility rail */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCDAD3] pb-5">
          <StoreStatusBadge workingHours={general.workingHours} />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-[#6E7175]">
            {hero.eyebrow ? <span>{hero.eyebrow}</span> : null}
            {hero.eyebrow && general.coordinatesLabel ? (
              <span className="text-[#DCDAD3]" aria-hidden="true">
                ·
              </span>
            ) : null}
            {general.coordinatesLabel ? <span>{general.coordinatesLabel}</span> : null}
          </div>
        </div>

        {/* Full-width display headline + asymmetric subhead & CTA row */}
        <div className="pt-10 pb-12 md:pt-14 md:pb-16 lg:pt-16 lg:pb-20">
          <SplitText
            id="hero-heading"
            text={hero.headline}
            as="h1"
            className="max-w-5xl font-display text-[38px] font-medium leading-[1.03] tracking-[-0.03em] text-[#161719] sm:text-[52px] lg:text-[66px]"
          />

          <div className="mt-8 grid grid-cols-1 gap-8 md:mt-10 lg:grid-cols-12 lg:items-end">
            <p className="max-w-2xl text-[16px] leading-[1.6] text-[#4F5256] md:text-[19px] lg:col-span-7">
              {hero.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <Magnet>
                <a
                  href={mapsHref || "#iletisim"}
                  target={mapsHref ? "_blank" : undefined}
                  rel={mapsHref ? "noopener noreferrer" : undefined}
                  className="inline-flex h-12 items-center gap-2 rounded-[6px] bg-[#1B1C1E] px-5 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#D95D24]"
                >
                  <MapPin className="h-4 w-4" strokeWidth={1.5} />
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </a>
              </Magnet>

              <Magnet>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] px-5 text-[14px] font-medium text-[#161719] transition-colors duration-150 hover:border-[#161719]/40 hover:bg-[#ECEAE3]"
                >
                  <MessageCircle className="h-4 w-4 text-[#4F5256]" strokeWidth={1.5} />
                  <span>{hero.secondaryCtaLabel}</span>
                </a>
              </Magnet>
            </div>
          </div>
        </div>

        {/* 4-column hairline operational info strip */}
        <div className="grid grid-cols-1 border-t border-l border-[#DCDAD3] sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Konum */}
          <a
            href="#iletisim"
            className="group border-r border-b border-[#DCDAD3] bg-[#FAF9F6] p-5 transition-colors duration-150 hover:bg-[#ECEAE3]/60 md:p-6"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#6E7175]">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Konum</span>
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#6E7175] transition-colors duration-150 group-hover:text-[#161719]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-[14px] font-medium leading-snug text-[#161719]">
              {general.address}
            </p>
          </a>

          {/* 2. Çalışma saatleri */}
          <div className="border-r border-b border-[#DCDAD3] bg-[#FAF9F6] p-5 md:p-6">
            <div className="flex items-center gap-2 font-mono text-xs text-[#6E7175]">
              <Clock className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Çalışma saatleri</span>
            </div>
            <p className="mt-3 font-mono text-[13px] font-medium tabular-nums text-[#161719]">
              {hours.primary}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-[#6E7175]">
              {hours.secondary}
            </p>
          </div>

          {/* 3. Telefon */}
          <div className="border-r border-b border-[#DCDAD3] bg-[#FAF9F6] p-5 md:p-6">
            <div className="flex items-center gap-2 font-mono text-xs text-[#6E7175]">
              <Phone className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Telefon</span>
            </div>
            <div className="mt-3 space-y-1">
              {general.phoneLandline ? (
                <a
                  href={formatPhoneHref(general.phoneLandline)}
                  className="block font-mono text-[13px] font-medium tabular-nums text-[#161719] transition-colors duration-150 hover:text-[#B84714]"
                >
                  {general.phoneLandline}
                </a>
              ) : null}
              {general.phoneMobile ? (
                <a
                  href={formatPhoneHref(general.phoneMobile)}
                  className="block font-mono text-xs tabular-nums text-[#4F5256] transition-colors duration-150 hover:text-[#B84714]"
                >
                  {general.phoneMobile}
                </a>
              ) : null}
            </div>
          </div>

          {/* 4. Yükleme ve erişim */}
          <div className="border-r border-b border-[#DCDAD3] bg-[#FAF9F6] p-5 md:p-6">
            <div className="flex items-center gap-2 font-mono text-xs text-[#6E7175]">
              <Truck className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Yükleme ve erişim</span>
            </div>
            <p className="mt-3 text-[14px] leading-snug text-[#161719]">
              {primaryAccessNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
