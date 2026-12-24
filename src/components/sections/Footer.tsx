import Link from "next/link";
import type { SiteContent } from "@/types/content";

interface FooterProps {
  general: SiteContent["general"];
}

const FOOTER_LINKS = [
  { href: "#hakkimizda", label: "Hakkımızda" },
  { href: "#reyonlar", label: "Reyonlar" },
  { href: "#markalar", label: "Markalar" },
  { href: "#iletisim", label: "İletişim" },
];

export function Footer({ general }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#1B1C1E] text-[#F4F3EF] pb-16 md:pb-0">
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              {general.logoUrl ? (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[#FAF9F6] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={general.logoUrl}
                    alt={`${general.companyName} — Darıca Yapı Market Logosu`}
                    width={36}
                    height={36}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </span>
              ) : (
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#F4F3EF]"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                    <path d="M4 18L10 6H14L20 18H16.2L12 9.4L7.8 18H4Z" fill="#1B1C1E" />
                    <rect x="9" y="14.5" width="6" height="2.5" fill="#D95D24" />
                  </svg>
                </span>
              )}
              <span className="font-display text-lg font-semibold tracking-[-0.02em]">
                {general.companyName}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#DCDAD3]/75">
              {general.tagline} — {general.address}, {general.district} / {general.city}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-xs text-[#DCDAD3]/55">Bölümler</p>
            <nav className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-[#DCDAD3]/85 transition-colors duration-150 hover:text-[#F4F3EF]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="md:col-span-3 md:text-right">
            <p className="font-mono text-xs text-[#DCDAD3]/55">İletişim</p>
            <div className="mt-3 space-y-1 font-mono text-sm tabular-nums text-[#F4F3EF]">
              {general.phoneLandline ? <p>{general.phoneLandline}</p> : null}
              {general.phoneMobile ? <p>{general.phoneMobile}</p> : null}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#F4F3EF]/12 pt-6 text-xs text-[#DCDAD3]/60">
          <p>
            © {year} {general.companyName}. Tüm hakları saklıdır
          </p>
          <Link
            href="/admin"
            className="font-mono text-xs text-[#DCDAD3]/45 transition-colors duration-150 hover:text-[#F4F3EF]"
          >
            Yönetim
          </Link>
        </div>
      </div>
    </footer>
  );
}
