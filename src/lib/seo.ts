import { sanitizeGoogleMapsLink } from "@/lib/maps";
import { buildOpeningHoursSpecification } from "@/lib/store-hours";
import type { SiteContent } from "@/types/content";

export const DEFAULT_SEO_TITLE =
  "Atkay Yapı | Darıca Yapı Market, Hırdavat ve İnşaat Malzemeleri";

export const DEFAULT_SEO_DESCRIPTION =
  "Darıca ve Gebze bölgesinin yapı marketi Atkay Yapı. Boya, tesisat, elektrik, el aletleri ve yapı kimyasallarında güçlü marka çeşitliliği ve hızlı tedarik.";

const FALLBACK_SITE_URL = "https://atkayyapi.com";

function normalizeOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.origin.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function getSiteUrl(fallbackSiteUrl?: string): string {
  return (
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    normalizeOrigin(process.env.VERCEL_URL) ??
    normalizeOrigin(fallbackSiteUrl) ??
    FALLBACK_SITE_URL
  );
}

export function getResolvedSeo(content: SiteContent): {
  title: string;
  description: string;
  googleSiteVerification: string;
  siteUrl: string;
} {
  const seo = content.seo ?? ({} as SiteContent["seo"]);
  const title = (seo.seoTitle || seo.metaTitle || DEFAULT_SEO_TITLE).trim();
  const description = (seo.seoDescription || seo.metaDescription || DEFAULT_SEO_DESCRIPTION).trim();
  const googleSiteVerification = (seo.googleSiteVerification || "").trim();
  const siteUrl = getSiteUrl(seo.siteUrl);

  return {
    title,
    description,
    googleSiteVerification,
    siteUrl,
  };
}

function toAbsoluteUrl(urlOrPath: string, siteUrl: string): string {
  const trimmed = urlOrPath.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return `${siteUrl}${trimmed}`;
  return `${siteUrl}/${trimmed}`;
}

function extractCoordinates(content: SiteContent): { latitude: number; longitude: number } | null {
  const { latitude, longitude, googleMapsEmbedUrl, googleMapsUrl } = content.general;
  if (
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    (latitude !== 0 || longitude !== 0)
  ) {
    return { latitude, longitude };
  }

  const combined = `${googleMapsEmbedUrl || ""} ${googleMapsUrl || ""}`;
  const pinMatch = combined.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ??
    combined.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/) ??
    combined.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (pinMatch) {
    const lat = Number(pinMatch[1]);
    const lng = Number(pinMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { latitude: lat, longitude: lng };
    }
  }

  return null;
}

function pruneEmpty<T>(value: T): T | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return (trimmed.length > 0 ? trimmed : undefined) as T | undefined;
  }
  if (Array.isArray(value)) {
    const cleaned = value
      .map((item) => pruneEmpty(item))
      .filter((item): item is NonNullable<typeof item> => item !== undefined);
    return (cleaned.length > 0 ? cleaned : undefined) as T | undefined;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .map(([key, val]) => [key, pruneEmpty(val)] as const)
      .filter(([, val]) => val !== undefined);
    return (entries.length > 0 ? Object.fromEntries(entries) : undefined) as T | undefined;
  }
  return value;
}

export function buildHardwareStoreJsonLd(content: SiteContent, siteUrlInput?: string) {
  const { title, description, siteUrl } = getResolvedSeo(content);
  const origin = siteUrlInput ? normalizeOrigin(siteUrlInput) ?? siteUrl : siteUrl;
  const coords = extractCoordinates(content);
  const mapsLink = sanitizeGoogleMapsLink(
    content.general.googleMapsUrl,
    coords?.latitude,
    coords?.longitude
  );

  const activeBrands = [...content.brands]
    .filter((b) => b.active && b.name.trim())
    .sort((a, b) => a.order - b.order)
    .map((b) => ({
      "@type": "Brand",
      name: b.name.trim(),
    }));

  const activeDepartments = [...content.departments]
    .filter((d) => d.active && d.title.trim())
    .sort((a, b) => a.order - b.order);

  const offerCatalog = activeDepartments.length
    ? {
        "@type": "OfferCatalog",
        name: "Yapı Market Reyonları",
        itemListElement: activeDepartments.map((dept, idx) => ({
          "@type": "OfferCatalog",
          position: idx + 1,
          name: dept.title.trim(),
          description: dept.summary.trim() || undefined,
          itemListElement: dept.tags
            .filter(Boolean)
            .map((tag) => ({
              "@type": "ListItem",
              name: tag.trim(),
            })),
        })),
      }
    : undefined;

  const sameAs = mapsLink && /^https?:\/\//i.test(mapsLink) ? [mapsLink] : undefined;

  const schema = {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    "@id": `${origin}/#hardwarestore`,
    name: content.general.companyName || "Atkay Yapı",
    alternateName: title,
    description,
    url: origin,
    logo: content.general.logoUrl ? toAbsoluteUrl(content.general.logoUrl, origin) : `${origin}/icon.png`,
    image: `${origin}/opengraph-image`,
    telephone: content.general.phoneLandline || content.general.phoneMobile,
    email: content.general.email,
    priceRange: "₺₺",
    address: {
      "@type": "PostalAddress",
      streetAddress: content.general.address,
      addressLocality: content.general.district || "Darıca",
      addressRegion: content.general.city || "Kocaeli",
      postalCode: content.general.postalCode,
      addressCountry: "TR",
    },
    geo: coords
      ? {
          "@type": "GeoCoordinates",
          latitude: coords.latitude,
          longitude: coords.longitude,
        }
      : undefined,
    hasMap: mapsLink || undefined,
    areaServed: ["Darıca", "Gebze", "Çayırova", "Kocaeli"],
    openingHoursSpecification: buildOpeningHoursSpecification(content.general.workingHours),
    brand: activeBrands,
    hasOfferCatalog: offerCatalog,
    sameAs,
  };

  return pruneEmpty(schema) ?? schema;
}
