import { resolveGoogleMapsEmbedUrl, sanitizeGoogleMapsLink } from "@/lib/maps";
import type {
  AudienceBlock,
  BrandItem,
  DepartmentItem,
  GalleryAspect,
  GalleryItem,
  SiteContent,
  StatItem,
  WorkingHourItem,
} from "@/types/content";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function asBool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => asString(item)).filter(Boolean);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateUrlOrEmpty(value: unknown): string {
  const s = asString(value);
  if (!s) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return s;
    }
    return "";
  } catch {
    return "";
  }
}

function sanitizeAudience(value: unknown, label: string): AudienceBlock {
  if (!isRecord(value)) {
    throw new Error(`${label} bloğu geçersiz`);
  }
  return {
    title: asString(value.title),
    subtitle: asString(value.subtitle),
    description: asString(value.description),
    points: asStringArray(value.points),
  };
}

export function validateSiteContent(input: unknown): SiteContent {
  if (!isRecord(input)) {
    throw new Error("Geçersiz içerik verisi");
  }

  if (!isRecord(input.general) || !isRecord(input.hero) || !isRecord(input.about) || !isRecord(input.seo)) {
    throw new Error("Zorunlu içerik bölümleri eksik");
  }

  const companyName = asString(input.general.companyName);
  if (!companyName) {
    throw new Error("Firma adı boş bırakılamaz");
  }

  const address = asString(input.general.address);
  const district = asString(input.general.district);
  const city = asString(input.general.city);
  const latitude = asNumber(input.general.latitude, 40.7739);
  const longitude = asNumber(input.general.longitude, 29.3752);
  const fallbackMapQuery = [companyName, address, district, city].filter(Boolean).join(", ");

  const rawHours = Array.isArray(input.general.workingHours) ? input.general.workingHours : [];
  const workingHours: WorkingHourItem[] = rawHours
    .filter(isRecord)
    .map((item, idx) => ({
      dayIndex: Math.min(7, Math.max(1, Math.round(asNumber(item.dayIndex, idx + 1)))),
      day: asString(item.day, `Gün ${idx + 1}`),
      open: asString(item.open, "08:00"),
      close: asString(item.close, "19:00"),
      closed: asBool(item.closed, false),
    }))
    .slice(0, 7);

  const rawStats = Array.isArray(input.about.stats) ? input.about.stats : [];
  const stats: StatItem[] = rawStats.filter(isRecord).map((item, idx) => ({
    id: asString(item.id, `stat-${idx + 1}`),
    value: Math.max(0, asNumber(item.value, 0)),
    suffix: asString(item.suffix),
    label: asString(item.label, "Metrik"),
    note: asString(item.note),
  }));

  const rawDepartments = Array.isArray(input.departments) ? input.departments : [];
  const departments: DepartmentItem[] = rawDepartments.filter(isRecord).map((item, idx) => ({
    id: asString(item.id, `dept-${idx + 1}`),
    code: asString(item.code, String(idx + 1).padStart(2, "0")),
    title: asString(item.title, "Reyon"),
    summary: asString(item.summary),
    tags: asStringArray(item.tags),
    imageUrl: validateUrlOrEmpty(item.imageUrl),
    active: asBool(item.active, true),
    order: asNumber(item.order, idx + 1),
  }));

  const rawBrands = Array.isArray(input.brands) ? input.brands : [];
  const brands: BrandItem[] = rawBrands.filter(isRecord).map((item, idx) => ({
    id: asString(item.id, `brand-${idx + 1}`),
    name: asString(item.name, "Marka"),
    category: asString(item.category),
    logoUrl: validateUrlOrEmpty(item.logoUrl),
    active: asBool(item.active, true),
    order: asNumber(item.order, idx + 1),
  }));

  const validAspects: GalleryAspect[] = ["wide", "square", "portrait", "tall"];
  const rawGallery = Array.isArray(input.gallery) ? input.gallery : [];
  const gallery: GalleryItem[] = rawGallery.filter(isRecord).map((item, idx) => {
    const rawAspect = asString(item.aspect, "square") as GalleryAspect;
    return {
      id: asString(item.id, `gal-${idx + 1}`),
      title: asString(item.title, "Mağaza karesi"),
      caption: asString(item.caption),
      imageUrl: validateUrlOrEmpty(item.imageUrl),
      aspect: validAspects.includes(rawAspect) ? rawAspect : "square",
      order: asNumber(item.order, idx + 1),
    };
  });

  return {
    general: {
      companyName,
      tagline: asString(input.general.tagline),
      logoUrl: validateUrlOrEmpty(input.general.logoUrl),
      announcement: asString(input.general.announcement),
      phoneLandline: asString(input.general.phoneLandline),
      phoneMobile: asString(input.general.phoneMobile),
      whatsappNumber: asString(input.general.whatsappNumber).replace(/[^\d]/g, ""),
      whatsappMessage: asString(input.general.whatsappMessage),
      email: asString(input.general.email),
      address,
      district,
      city,
      postalCode: asString(input.general.postalCode),
      coordinatesLabel: asString(input.general.coordinatesLabel),
      latitude,
      longitude,
      googleMapsUrl: sanitizeGoogleMapsLink(asString(input.general.googleMapsUrl), latitude, longitude),
      googleMapsEmbedUrl: resolveGoogleMapsEmbedUrl(
        asString(input.general.googleMapsEmbedUrl),
        fallbackMapQuery,
        latitude,
        longitude
      ),
      workingHours,
      accessNotes: asStringArray(input.general.accessNotes),
    },
    hero: {
      eyebrow: asString(input.hero.eyebrow),
      headline: asString(input.hero.headline),
      subheadline: asString(input.hero.subheadline),
      primaryCtaLabel: asString(input.hero.primaryCtaLabel, "Yol tarifi al"),
      secondaryCtaLabel: asString(input.hero.secondaryCtaLabel, "WhatsApp ile ulaş"),
      imageUrl: validateUrlOrEmpty(input.hero.imageUrl),
      imageAlt: asString(input.hero.imageAlt),
    },
    about: {
      title: asString(input.about.title, "Hakkımızda"),
      manifesto: asString(input.about.manifesto),
      individual: sanitizeAudience(input.about.individual, "Bireysel müşteri"),
      professional: sanitizeAudience(input.about.professional, "Profesyonel tedarik"),
      stats,
    },
    departments,
    brands,
    gallery,
    seo: {
      metaTitle: asString(input.seo.seoTitle) || asString(input.seo.metaTitle, companyName),
      metaDescription: asString(input.seo.seoDescription) || asString(input.seo.metaDescription),
      siteUrl: validateUrlOrEmpty(input.seo.siteUrl),
      seoTitle: asString(input.seo.seoTitle) || asString(input.seo.metaTitle),
      seoDescription: asString(input.seo.seoDescription) || asString(input.seo.metaDescription),
      googleSiteVerification: asString(input.seo.googleSiteVerification),
    },
    updatedAt: new Date().toISOString(),
  };
}
