"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from "lucide-react";
import type { SiteContent } from "@/types/content";
import { resolveGoogleMapsEmbedUrl, sanitizeGoogleMapsLink } from "@/lib/maps";
import { formatPhoneHref, formatWhatsAppHref, getIstanbulStoreStatus } from "@/lib/store-hours";

interface ContactSectionProps {
  general: SiteContent["general"];
}

export function ContactSection({ general }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [todayIndex, setTodayIndex] = useState<number | null>(null);

  useEffect(() => {
    setTodayIndex(getIstanbulStoreStatus(general.workingHours).todayDayIndex);
  }, [general.workingHours]);

  const addressAlreadyHasDistrict =
    Boolean(general.district) &&
    general.address.toLocaleLowerCase("tr-TR").includes(general.district.toLocaleLowerCase("tr-TR"));
  const fullAddress = addressAlreadyHasDistrict
    ? general.address
    : `${general.address}, ${general.postalCode} ${general.district} / ${general.city}`;
  const whatsappUrl = formatWhatsAppHref(general.whatsappNumber, general.whatsappMessage);
  const mapsHref = sanitizeGoogleMapsLink(general.googleMapsUrl, general.latitude, general.longitude);
  const embedSrc = resolveGoogleMapsEmbedUrl(
    general.googleMapsEmbedUrl,
    `${general.companyName}, ${general.address}`,
    general.latitude,
    general.longitude
  );

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = fullAddress;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section id="iletisim" aria-labelledby="iletisim-heading" className="border-b border-[#DCDAD3] bg-[#F4F3EF]">
      <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-6 md:py-24 lg:px-8">
        <div className="flex items-center gap-3 font-mono text-xs text-[#6E7175]">
          <span className="tabular-nums text-[#B84714]">04</span>
          <span className="h-px w-8 bg-[#DCDAD3]" aria-hidden="true" />
          <span>İletişim ve ulaşım</span>
        </div>

        <h2 id="iletisim-heading" className="mt-4 font-display text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#161719] md:text-[40px]">
          Mağazamızı ziyaret edin
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left details block */}
          <div className="space-y-6 lg:col-span-6">
            {/* Address card */}
            <div className="rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#6E7175]">
                    <MapPin className="h-4 w-4" strokeWidth={1.5} />
                    <span>Açık adres</span>
                  </div>
                  <p className="mt-2.5 text-[16px] font-medium leading-snug text-[#161719]">
                    {general.address}
                  </p>
                  {!addressAlreadyHasDistrict ? (
                    <p className="mt-1 text-[14px] text-[#4F5256]">
                      {general.postalCode} {general.district} / {general.city}
                    </p>
                  ) : null}
                  {general.coordinatesLabel ? (
                    <p className="mt-2 font-mono text-xs tabular-nums text-[#6E7175]">
                      {general.coordinatesLabel}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex h-9 shrink-0 items-center gap-2 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 text-xs font-medium text-[#161719] transition-colors duration-150 hover:border-[#161719]/40 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#16A34A]" strokeWidth={1.5} />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#4F5256]" strokeWidth={1.5} />
                      <span>Adresi kopyala</span>
                    </>
                  )}
                </button>
              </div>

              {/* Contact channels */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#DCDAD3] pt-5 sm:grid-cols-2">
                {general.phoneLandline ? (
                  <a
                    href={formatPhoneHref(general.phoneLandline)}
                    className="flex items-center gap-2.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3.5 py-2.5 text-sm text-[#161719] transition-colors duration-150 hover:border-[#161719]/40"
                  >
                    <Phone className="h-4 w-4 text-[#4F5256] shrink-0" strokeWidth={1.5} />
                    <span className="font-mono text-[13px] tabular-nums">{general.phoneLandline}</span>
                  </a>
                ) : null}

                {general.phoneMobile ? (
                  <a
                    href={formatPhoneHref(general.phoneMobile)}
                    className="flex items-center gap-2.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3.5 py-2.5 text-sm text-[#161719] transition-colors duration-150 hover:border-[#161719]/40"
                  >
                    <Phone className="h-4 w-4 text-[#4F5256] shrink-0" strokeWidth={1.5} />
                    <span className="font-mono text-[13px] tabular-nums">{general.phoneMobile}</span>
                  </a>
                ) : null}

                {general.whatsappNumber ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3.5 py-2.5 text-sm font-medium text-[#161719] transition-colors duration-150 hover:border-[#161719]/40"
                  >
                    <MessageCircle className="h-4 w-4 text-[#B84714] shrink-0" strokeWidth={1.5} />
                    <span>WhatsApp hattı</span>
                  </a>
                ) : null}

                {general.email ? (
                  <a
                    href={`mailto:${general.email}`}
                    className="flex items-center gap-2.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3.5 py-2.5 text-sm text-[#161719] transition-colors duration-150 hover:border-[#161719]/40"
                  >
                    <Mail className="h-4 w-4 text-[#4F5256] shrink-0" strokeWidth={1.5} />
                    <span className="truncate text-[13px]">{general.email}</span>
                  </a>
                ) : null}
              </div>
            </div>

            {/* Working hours table */}
            <div className="rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] p-6">
              <div className="flex items-center gap-2 font-mono text-xs text-[#6E7175]">
                <Clock className="h-4 w-4" strokeWidth={1.5} />
                <span>Çalışma saatleri (İstanbul)</span>
              </div>
              <div className="mt-4 divide-y divide-[#DCDAD3] border-t border-b border-[#DCDAD3]">
                {general.workingHours.map((item) => {
                  const isToday = todayIndex === item.dayIndex;
                  return (
                    <div
                      key={item.dayIndex}
                      className={`flex items-center justify-between px-2 py-2.5 text-sm ${
                        isToday ? "bg-[#ECEAE3] font-medium text-[#161719]" : "text-[#4F5256]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isToday ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#D95D24]" aria-hidden="true" />
                        ) : null}
                        <span>{item.day}</span>
                      </span>
                      <span className="font-mono text-[13px] tabular-nums">
                        {item.closed ? "Kapalı" : `${item.open} – ${item.close}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Access / Loading notes */}
            {general.accessNotes.length > 0 ? (
              <div className="rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] p-6">
                <div className="flex items-center gap-2 font-mono text-xs text-[#6E7175]">
                  <Truck className="h-4 w-4" strokeWidth={1.5} />
                  <span>Ulaşım ve yükleme bilgileri</span>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {general.accessNotes.map((note, idx) => (
                    <li key={`${idx}-${note}`} className="flex items-start gap-3 text-[14px] text-[#161719]">
                      <span className="font-mono text-xs tabular-nums text-[#B84714] pt-0.5">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Right Map embed */}
          <div className="flex flex-col lg:col-span-6">
            <div className="flex flex-1 flex-col overflow-hidden rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6]">
              <div className="relative min-h-[360px] flex-1 bg-[#ECEAE3]">
                {embedSrc ? (
                  <iframe
                    src={embedSrc}
                    title={`${general.companyName} konumu`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full min-h-[360px] w-full border-0"
                  />
                ) : (
                  <div className="flex h-full min-h-[360px] items-center justify-center p-8 text-sm text-[#6E7175]">
                    Harita bağlantısı yönetim panelinden eklenebilir
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCDAD3] px-5 py-4">
                <div>
                  <span className="block text-sm font-medium text-[#161719]">
                    {general.district}, {general.city}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#6E7175]">
                    {general.coordinatesLabel}
                  </span>
                </div>

                {mapsHref ? (
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[#1B1C1E] px-4 text-[13px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#D95D24]"
                  >
                    <span>Google Haritalar&apos;da aç</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
