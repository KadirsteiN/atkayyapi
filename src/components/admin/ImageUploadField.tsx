"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Trash2, Upload } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  acceptHint?: string;
  previewClassName?: string;
  onNotify: (message: string, type: "success" | "error") => void;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export function ImageUploadField({
  label,
  value,
  onChange,
  acceptHint = "SVG, PNG, JPG veya WebP (maks. 5 MB)",
  previewClassName = "h-20 w-32",
  onNotify,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      onNotify("Yalnızca SVG, PNG, JPG veya WebP yüklenebilir", "error");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_BYTES) {
      onNotify("Dosya boyutu en fazla 5 MB olabilir", "error");
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        onNotify(data.error || "Görsel yüklenemedi", "error");
        return;
      }

      onChange(data.url);
      onNotify("Görsel yüklendi, yayınlamak için kaydedin", "success");
    } catch {
      onNotify("Yükleme sırasında bağlantı hatası oluştu", "error");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[13px] font-medium text-[#161719]">{label}</label>
      <div className="flex flex-wrap items-start gap-4">
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-[#DCDAD3] bg-[#ECEAE3] ${previewClassName}`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="font-mono text-[11px] text-[#6E7175]">Görsel yok</span>
          )}
        </div>

        <div className="min-w-[220px] flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept=".svg,.png,.jpg,.jpeg,.webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] px-3 text-[13px] font-medium text-[#161719] transition-colors duration-150 hover:border-[#1B1C1E] disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-4 w-4 text-[#4F5256]" strokeWidth={1.5} />
              <span>{uploading ? "Yükleniyor..." : "Görsel yükle"}</span>
            </button>

            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[#DCDAD3] bg-[#FAF9F6] px-3 text-[13px] text-[#B91C1C] transition-colors duration-150 hover:border-[#DC2626]/40 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Kaldır</span>
              </button>
            ) : null}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... veya https://..."
            className="h-9 w-full rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 font-mono text-xs text-[#161719] placeholder:text-[#6E7175] focus:border-[#1B1C1E] focus:outline-none"
          />
          <p className="font-mono text-[11px] text-[#6E7175]">{acceptHint}</p>
        </div>
      </div>
    </div>
  );
}
