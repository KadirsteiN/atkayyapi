export interface WorkingHourItem {
  dayIndex: number; // 1=Pazartesi ... 7=Pazar
  day: string;
  open: string; // HH:MM
  close: string; // HH:MM
  closed: boolean;
}

export interface StatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  note?: string;
}

export interface DepartmentItem {
  id: string;
  code: string;
  title: string;
  summary: string;
  tags: string[];
  imageUrl: string;
  active: boolean;
  order: number;
}

export interface BrandItem {
  id: string;
  name: string;
  category?: string;
  logoUrl: string;
  active: boolean;
  order: number;
}

export type GalleryAspect = "wide" | "square" | "portrait" | "tall";

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  aspect: GalleryAspect;
  order: number;
}

export interface AudienceBlock {
  title: string;
  subtitle: string;
  description: string;
  points: string[];
}

export interface SiteContent {
  general: {
    companyName: string;
    tagline: string;
    logoUrl: string;
    announcement: string;
    phoneLandline: string;
    phoneMobile: string;
    whatsappNumber: string;
    whatsappMessage: string;
    email: string;
    address: string;
    district: string;
    city: string;
    postalCode: string;
    coordinatesLabel: string;
    latitude: number;
    longitude: number;
    googleMapsUrl: string;
    googleMapsEmbedUrl: string;
    workingHours: WorkingHourItem[];
    accessNotes: string[];
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    imageUrl: string;
    imageAlt: string;
  };
  about: {
    title: string;
    manifesto: string;
    individual: AudienceBlock;
    professional: AudienceBlock;
    stats: StatItem[];
  };
  departments: DepartmentItem[];
  brands: BrandItem[];
  gallery: GalleryItem[];
  seo: {
    metaTitle: string;
    metaDescription: string;
    siteUrl: string;
    seoTitle?: string;
    seoDescription?: string;
    googleSiteVerification?: string;
  };
  updatedAt: string;
}
