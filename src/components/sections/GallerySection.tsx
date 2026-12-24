import type { GalleryItem } from "@/types/content";
import { Masonry } from "@/components/reactbits/Masonry";

interface GallerySectionProps {
  gallery: GalleryItem[];
}

export function GallerySection({ gallery }: GallerySectionProps) {
  const orderedGallery = [...gallery].sort((a, b) => a.order - b.order);
  if (!orderedGallery.length) return null;

  return (
    <section id="magaza" className="border-b border-[#DCDAD3] bg-[#F4F3EF]">
      <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-6 md:py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3 font-mono text-xs text-[#6E7175]">
              <span className="tabular-nums text-[#B84714]">04</span>
              <span className="h-px w-8 bg-[#DCDAD3]" aria-hidden="true" />
              <span>Mağazadan kareler</span>
            </div>
            <h2 className="mt-4 font-display text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#161719] md:text-[40px]">
              Düzenli raf mimarisi ve reyon hacmi
            </h2>
          </div>

          <p className="max-w-md text-[14px] leading-[1.6] text-[#4F5256]">
            Gerçek mağaza fotoğraflarını yönetim panelindeki galeri sekmesinden dilediğiniz zaman güncelleyebilirsiniz.
          </p>
        </div>

        <div className="mt-10">
          <Masonry items={orderedGallery} />
        </div>
      </div>
    </section>
  );
}
