import type { DepartmentItem } from "@/types/content";
import { FlowingMenu } from "@/components/reactbits/FlowingMenu";

interface DepartmentsSectionProps {
  departments: DepartmentItem[];
}

export function DepartmentsSection({ departments }: DepartmentsSectionProps) {
  const activeDepartments = [...departments]
    .filter((d) => d.active)
    .sort((a, b) => a.order - b.order);

  return (
    <section id="reyonlar" aria-labelledby="reyonlar-heading" className="border-b border-[#DCDAD3] bg-[#F4F3EF]">
      <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-6 md:py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3 font-mono text-xs text-[#6E7175]">
              <span className="tabular-nums text-[#B84714]">02</span>
              <span className="h-px w-8 bg-[#DCDAD3]" aria-hidden="true" />
              <span>Reyonlar ve ürün grupları</span>
            </div>
            <h2 id="reyonlar-heading" className="mt-4 font-display text-3xl font-medium leading-[1.1] tracking-[-0.025em] text-[#161719] md:text-[40px]">
              Mağazamızda yer alan ana reyonlar
            </h2>
          </div>

          <p className="max-w-md text-[14px] leading-[1.6] text-[#4F5256]">
            Fiyat listesi veya çevrimiçi sepet yerine doğrudan reyon kapsamımızı paylaşıyoruz. Detayları sabitlemek için bir satıra tıklayabilirsiniz.
          </p>
        </div>

        <div className="mt-10">
          <FlowingMenu items={activeDepartments} />
        </div>
      </div>
    </section>
  );
}
