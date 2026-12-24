"use client";

import { useState } from "react";
import type { BrandItem } from "@/types/content";

interface LogoLoopProps {
  brands: BrandItem[];
}

function BrandTile({
  brand,
  isDuplicate = false,
}: {
  brand: BrandItem;
  isDuplicate?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  if (brand.logoUrl && !imgError) {
    return (
      <div
        className="group flex h-16 w-44 shrink-0 items-center justify-center rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] px-5 transition-colors duration-200 hover:border-[#161719]/30"
        title={brand.name}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.logoUrl}
          alt={isDuplicate ? "" : `${brand.name} — Atkay Yapı Darıca Referans Markası`}
          width={144}
          height={36}
          loading="lazy"
          onError={() => setImgError(true)}
          className="max-h-9 w-full object-contain grayscale opacity-75 transition-[filter,opacity] duration-200 group-hover:grayscale-0 group-hover:opacity-100"
        />
      </div>
    );
  }

  return (
    <div className="group flex h-16 w-44 shrink-0 flex-col justify-center rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] px-4 transition-colors duration-200 hover:border-[#161719]/35">
      <span className="truncate font-display text-[15px] font-medium tracking-[-0.01em] text-[#161719] opacity-85 transition-opacity duration-200 group-hover:opacity-100">
        {brand.name}
      </span>
      {brand.category ? (
        <span className="mt-0.5 truncate font-mono text-[11px] text-[#6E7175]">
          {brand.category}
        </span>
      ) : null}
    </div>
  );
}

export function LogoLoop({ brands }: LogoLoopProps) {
  const [showAllGrid, setShowAllGrid] = useState(false);

  if (!brands.length) {
    return null;
  }

  return (
    <div className="w-full">
      {!showAllGrid ? (
        <div
          className="logo-loop-root relative overflow-hidden py-2"
          aria-label="Referans markalar şeridi"
        >
          {/* Edge fade masks matching page concrete tone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#F4F3EF] to-transparent md:w-24"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#F4F3EF] to-transparent md:w-24"
          />

          <div className="logo-loop-track gap-4 pr-4">
            {/* Primary semantic brand list */}
            <ul className="flex shrink-0 items-center gap-4">
              {brands.map((brand) => (
                <li key={brand.id} className="shrink-0">
                  <BrandTile brand={brand} />
                </li>
              ))}
            </ul>

            {/* Visual clone hidden from crawlers and screen readers */}
            <div className="flex shrink-0 items-center gap-4" aria-hidden="true">
              {brands.map((brand) => (
                <BrandTile key={`dup-${brand.id}`} brand={brand} isDuplicate />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {brands.map((brand) => (
            <li
              key={brand.id}
              className="flex h-16 items-center justify-center rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] px-4"
            >
              {brand.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logoUrl}
                  alt={`${brand.name} — Atkay Yapı Darıca Referans Markası`}
                  width={144}
                  height={36}
                  loading="lazy"
                  className="max-h-9 w-full object-contain grayscale opacity-85"
                />
              ) : (
                <div className="min-w-0 text-center">
                  <span className="block truncate font-display text-[14px] font-medium text-[#161719]">
                    {brand.name}
                  </span>
                  {brand.category ? (
                    <span className="block truncate font-mono text-[11px] text-[#6E7175]">
                      {brand.category}
                    </span>
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#DCDAD3] pt-4">
        <span className="font-mono text-xs tabular-nums text-[#6E7175]">
          {brands.length} referans marka listeleniyor
        </span>
        <button
          type="button"
          onClick={() => setShowAllGrid((v) => !v)}
          className="text-[13px] font-medium text-[#161719] underline decoration-[#DCDAD3] underline-offset-4 transition-colors duration-150 hover:decoration-[#D95D24] cursor-pointer"
        >
          {showAllGrid ? "Akış görünümüne dön" : "Tüm markaları sabit listele"}
        </button>
      </div>
    </div>
  );
}
