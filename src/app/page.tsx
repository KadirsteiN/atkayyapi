import { getContent } from "@/lib/content";
import { buildHardwareStoreJsonLd, getSiteUrl } from "@/lib/seo";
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

export default async function HomePage() {
  const content = await getContent();
  const siteUrl = getSiteUrl(content.seo.siteUrl);
  const jsonLd = buildHardwareStoreJsonLd(content, siteUrl);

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
