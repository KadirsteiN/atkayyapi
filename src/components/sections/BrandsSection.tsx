import type { BrandItem } from "@/types/content";
import { LogoLoop } from "@/components/reactbits/LogoLoop";

interface BrandsSectionProps {
  brands: BrandItem[];
}

export function BrandsSection({ brands }: BrandsSectionProps) {
  const activeBrands = [...brands]
    .filter((b) => b.active)
    .sort((a, b) => a.order - b.order);

  if (!activeBrands.length) return null;

  return (
    <section id="markalar" aria-labelledby="markalar-heading" className="border-b border-[#DCDAD3] bg-[#F4F3EF]">
      <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-6 md:py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3 font-mono text-xs text-[#6E7175]">
              <span className="tabular-nums text-[#B84714]">03</span>
              <span className="h-px w-8 bg-[#DCDAD3]" aria-hidden="true" />
              <span>Marka referansları</span>
            </div>
            <h2 id="markalar-heading" className="mt-4 font-display text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#161719] md:text-[40px]">
              Reyonlarımızda bulunan başlıca markalar
            </h2>
          </div>

          <p className="max-w-md text-[14px] leading-[1.6] text-[#4F5256]">
            Uzun ömürlü uygulama ve şantiye standartlarını karşılayan üreticilerle düzenli tedarik sürdürüyoruz.
          </p>
        </div>

        <div className="mt-10">
          <LogoLoop brands={activeBrands} />
        </div>
      </div>
    </section>
  );
}
