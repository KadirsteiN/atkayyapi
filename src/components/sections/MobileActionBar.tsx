import { MapPin, MessageCircle, Phone } from "lucide-react";
import type { SiteContent } from "@/types/content";
import { sanitizeGoogleMapsLink } from "@/lib/maps";
import { formatPhoneHref, formatWhatsAppHref } from "@/lib/store-hours";

interface MobileActionBarProps {
  general: SiteContent["general"];
}

export function MobileActionBar({ general }: MobileActionBarProps) {
  const callHref = formatPhoneHref(general.phoneMobile || general.phoneLandline);
  const waHref = formatWhatsAppHref(general.whatsappNumber, general.whatsappMessage);
  const mapsHref = sanitizeGoogleMapsLink(general.googleMapsUrl, general.latitude, general.longitude);

  return (
    <nav
      aria-label="Hızlı iletişim çubuğu"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCDAD3] bg-[#FAF9F6] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid h-14 grid-cols-3 divide-x divide-[#DCDAD3]">
        <a
          href={callHref}
          className="flex items-center justify-center gap-2 text-[13px] font-medium text-[#161719]"
        >
          <Phone className="h-4 w-4 text-[#4F5256]" strokeWidth={1.5} />
          <span>Ara</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-[13px] font-medium text-[#161719]"
        >
          <MessageCircle className="h-4 w-4 text-[#B84714]" strokeWidth={1.5} />
          <span>WhatsApp</span>
        </a>

        <a
          href={mapsHref || "#iletisim"}
          target={mapsHref ? "_blank" : undefined}
          rel={mapsHref ? "noopener noreferrer" : undefined}
          className="flex items-center justify-center gap-2 bg-[#1B1C1E] text-[13px] font-medium text-[#F4F3EF]"
        >
          <MapPin className="h-4 w-4" strokeWidth={1.5} />
          <span>Yol tarifi</span>
        </a>
      </div>
    </nav>
  );
}
