"use client";

export type FallbackVariant =
  | "hero"
  | "boya"
  | "aletler"
  | "tesisat"
  | "elektrik"
  | "yapi"
  | "hirdavat"
  | "bahce"
  | "generic";

export function getDepartmentVariant(code: string, title: string): FallbackVariant {
  const lower = title.toLocaleLowerCase("tr-TR");
  if (lower.includes("boya") || lower.includes("izolasyon") || code === "01") return "boya";
  if (lower.includes("alet") || lower.includes("makine") || code === "02") return "aletler";
  if (lower.includes("tesisat") || lower.includes("vitrifiye") || code === "03") return "tesisat";
  if (lower.includes("elektrik") || lower.includes("aydınlatma") || code === "04") return "elektrik";
  if (lower.includes("kimyasal") || lower.includes("harç") || code === "05") return "yapi";
  if (lower.includes("hırdavat") || lower.includes("bağlantı") || code === "06") return "hirdavat";
  if (lower.includes("bahçe") || lower.includes("dış mekan") || code === "07") return "bahce";
  return "generic";
}

export function getGalleryVariant(title: string, index: number): FallbackVariant {
  const lower = title.toLocaleLowerCase("tr-TR");
  if (lower.includes("boya")) return "boya";
  if (lower.includes("alet")) return "aletler";
  if (lower.includes("tesisat")) return "tesisat";
  if (lower.includes("elektrik")) return "elektrik";
  if (lower.includes("kimyasal") || lower.includes("yükleme")) return "yapi";
  const order: FallbackVariant[] = ["hero", "elektrik", "tesisat", "yapi", "aletler", "boya"];
  return order[index % order.length] ?? "generic";
}

export function ArchitecturalFallback({
  variant = "generic",
  label,
  className = "",
}: {
  variant?: FallbackVariant;
  label?: string;
  className?: string;
}) {
  const isDark = variant === "aletler" || variant === "elektrik" || variant === "hirdavat";

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${
        isDark ? "bg-[#1B1C1E] text-[#F4F3EF]" : "bg-[#ECEAE3] text-[#161719]"
      } ${className}`}
    >
      <svg
        viewBox="0 0 320 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        <g stroke={isDark ? "#F4F3EF" : "#161719"} strokeOpacity="0.08" strokeWidth="1">
          <line x1="80" y1="0" x2="80" y2="200" />
          <line x1="160" y1="0" x2="160" y2="200" />
          <line x1="240" y1="0" x2="240" y2="200" />
          <line x1="0" y1="50" x2="320" y2="50" />
          <line x1="0" y1="100" x2="320" y2="100" />
          <line x1="0" y1="150" x2="320" y2="150" />
        </g>

        <rect
          x="56"
          y="36"
          width="208"
          height="128"
          stroke={isDark ? "#F4F3EF" : "#161719"}
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <line x1="56" y1="84" x2="264" y2="84" stroke="#D95D24" strokeWidth="1.5" />
        <rect
          x="84"
          y="102"
          width="52"
          height="42"
          fill={isDark ? "#F4F3EF" : "#1B1C1E"}
          fillOpacity="0.14"
        />
        <rect x="150" y="102" width="38" height="42" fill="#D95D24" fillOpacity="0.85" />
        <rect
          x="202"
          y="102"
          width="34"
          height="42"
          fill={isDark ? "#F4F3EF" : "#1B1C1E"}
          fillOpacity="0.22"
        />
        <line
          x1="44"
          y1="176"
          x2="276"
          y2="176"
          stroke={isDark ? "#F4F3EF" : "#161719"}
          strokeOpacity="0.2"
          strokeWidth="1"
        />
      </svg>

      {label ? (
        <span
          className={`absolute bottom-3 left-3 font-mono text-[11px] tabular-nums ${
            isDark ? "text-[#F4F3EF]/70" : "text-[#4F5256]"
          }`}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}
