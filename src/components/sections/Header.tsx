"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import type { SiteContent } from "@/types/content";
import { sanitizeGoogleMapsLink } from "@/lib/maps";
import { Magnet } from "@/components/reactbits/Magnet";

interface HeaderProps {
  general: SiteContent["general"];
}

const NAV_LINKS = [
  { href: "#hakkimizda", label: "Hakkımızda" },
  { href: "#reyonlar", label: "Reyonlar" },
  { href: "#markalar", label: "Markalar" },
  { href: "#iletisim", label: "İletişim" },
];

export function Header({ general }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const hasAnnouncement = Boolean(general.announcement?.trim());
  const mapsHref = sanitizeGoogleMapsLink(general.googleMapsUrl, general.latitude, general.longitude);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-[#F4F3EF]/95 backdrop-blur-sm">
        {hasAnnouncement ? (
          <div className="border-b border-[#1B1C1E] bg-[#1B1C1E] px-4 py-2 text-[#F4F3EF] md:px-6">
            <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-2.5 text-center text-xs leading-snug">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D95D24] shrink-0" aria-hidden="true" />
              <span>{general.announcement}</span>
            </div>
          </div>
        ) : null}

        <div className="border-b border-[#DCDAD3]">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 md:px-6 lg:px-8">
            {/* Logo / Wordmark */}
            <a
              href="#ust"
              className="flex items-center gap-3 text-[#161719] shrink-0"
              aria-label={`${general.companyName} ana sayfa`}
            >
              {general.logoUrl && !logoError ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={general.logoUrl}
                    alt={`${general.companyName} — Darıca Yapı Market Logosu`}
                    width={40}
                    height={40}
                    onError={() => setLogoError(true)}
                    className="h-10 w-10 shrink-0 object-contain"
                  />
                  <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.02em]">
                    {general.companyName}
                  </span>
                </>
              ) : (
                <>
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#1B1C1E]"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                      <path d="M4 18L10 6H14L20 18H16.2L12 9.4L7.8 18H4Z" fill="#F4F3EF" />
                      <rect x="9" y="14.5" width="6" height="2.5" fill="#D95D24" />
                    </svg>
                  </span>
                  <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.02em]">
                    {general.companyName}
                  </span>
                </>
              )}
            </a>

            {/* Desktop Navigation */}
            <nav
              aria-label="Ana menü"
              className="hidden items-center gap-7 md:flex"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[14px] font-medium text-[#4F5256] transition-colors duration-150 hover:text-[#161719]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Desktop CTA & Mobile Menu Button */}
            <div className="flex items-center gap-3">
              <div className="hidden md:flex">
                <Magnet>
                  <a
                    href={mapsHref || "#iletisim"}
                    target={mapsHref ? "_blank" : undefined}
                    rel={mapsHref ? "noopener noreferrer" : undefined}
                    className="inline-flex h-9 items-center gap-2 rounded-[6px] bg-[#1B1C1E] px-4 text-[13px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#D95D24]"
                  >
                    <span>Yol tarifi al</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </a>
                </Magnet>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-label="Menüyü aç"
                className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] text-[#161719] md:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile full-screen drawer rendered outside backdrop-blur header */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#F4F3EF] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobil navigasyon"
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#DCDAD3] px-4">
            <span className="flex items-center gap-3 text-[#161719]">
              {general.logoUrl && !logoError ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={general.logoUrl}
                    alt={`${general.companyName} — Darıca Yapı Market Logosu`}
                    width={40}
                    height={40}
                    onError={() => setLogoError(true)}
                    className="h-10 w-10 shrink-0 object-contain"
                  />
                  <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.02em]">
                    {general.companyName}
                  </span>
                </>
              ) : (
                <>
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#1B1C1E]"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                      <path d="M4 18L10 6H14L20 18H16.2L12 9.4L7.8 18H4Z" fill="#F4F3EF" />
                      <rect x="9" y="14.5" width="6" height="2.5" fill="#D95D24" />
                    </svg>
                  </span>
                  <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.02em]">
                    {general.companyName}
                  </span>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Menüyü kapat"
              className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] text-[#161719] cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-4 py-8">
            <nav className="flex flex-col border-t border-[#DCDAD3]">
              {NAV_LINKS.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-[#DCDAD3] py-5 font-display text-2xl font-medium tracking-[-0.02em] text-[#161719]"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-xs tabular-nums text-[#6E7175]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </a>
              ))}
            </nav>

            <div className="space-y-4 border-t border-[#DCDAD3] pt-6">
              <p className="text-sm text-[#4F5256]">
                {general.address}, {general.district} / {general.city}
              </p>
              <a
                href={mapsHref || "#iletisim"}
                target={mapsHref ? "_blank" : undefined}
                rel={mapsHref ? "noopener noreferrer" : undefined}
                onClick={() => setMobileOpen(false)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-[#1B1C1E] text-sm font-medium text-[#F4F3EF]"
              >
                <span>Yol tarifi al</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
