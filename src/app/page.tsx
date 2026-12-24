import { getContent } from "@/lib/content";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { Noise } from "@/components/reactbits/Noise";
import { Header } from "@/components/sections/Header";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { DepartmentsSection } from "@/components/sections/DepartmentsSection";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/sections/Footer";
import { MobileActionBar } from "@/components/sections/MobileActionBar";

export const dynamic = "force-dynamic";

const SCHEMA_DAY_MAP: Record<number, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

export default async function HomePage() {
  const content = await getContent();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    name: content.general.companyName,
    description: content.seo.metaDescription,
    url: content.seo.siteUrl || undefined,
    telephone: content.general.phoneLandline || content.general.phoneMobile,
    email: content.general.email || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: content.general.address,
      addressLocality: content.general.district,
      addressRegion: content.general.city,
      postalCode: content.general.postalCode,
      addressCountry: "TR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: content.general.latitude,
      longitude: content.general.longitude,
    },
    areaServed: [
      { "@type": "City", name: "Darıca" },
      { "@type": "City", name: "Gebze" },
      { "@type": "City", name: "Çayırova" },
      { "@type": "AdministrativeArea", name: "Kocaeli" },
    ],
    openingHoursSpecification: content.general.workingHours
      .filter((item) => !item.closed)
      .map((item) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: SCHEMA_DAY_MAP[item.dayIndex] ?? "Monday",
        opens: item.open,
        closes: item.close,
      })),
  };

  return (
    <SmoothScroll>
      <Noise />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen bg-[#F4F3EF] text-[#161719]">
        <Header general={content.general} />
        <main>
          <HeroSection hero={content.hero} general={content.general} />
          <AboutSection about={content.about} />
          <DepartmentsSection departments={content.departments} />
          <BrandsSection brands={content.brands} />
          <ContactSection general={content.general} />
        </main>
        <Footer general={content.general} />
        <MobileActionBar general={content.general} />
      </div>
    </SmoothScroll>
  );
}
