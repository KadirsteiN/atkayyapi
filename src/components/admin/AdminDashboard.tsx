"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  LogOut,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type {
  BrandItem,
  DepartmentItem,
  SiteContent,
  StatItem,
} from "@/types/content";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface AdminDashboardProps {
  initialContent: SiteContent;
  storageMode: "blob" | "local";
}

type AdminTab = "general" | "hero" | "departments" | "brands";

const TABS: { id: AdminTab; label: string }[] = [
  { id: "general", label: "Genel ve iletişim" },
  { id: "hero", label: "Hero ve hakkımızda" },
  { id: "departments", label: "Reyonlar" },
  { id: "brands", label: "Marka referansları" },
];

const inputClass =
  "h-10 w-full rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 text-sm text-[#161719] placeholder:text-[#6E7175] focus:border-[#1B1C1E] focus:outline-none";

const textareaClass =
  "w-full rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] p-3 text-sm leading-relaxed text-[#161719] placeholder:text-[#6E7175] focus:border-[#1B1C1E] focus:outline-none";

const labelClass = "block text-[13px] font-medium text-[#161719] mb-1.5";

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const temp = copy[index];
  copy[index] = copy[target];
  copy[target] = temp;
  return copy;
}

export function AdminDashboard({ initialContent, storageMode }: AdminDashboardProps) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [activeTab, setActiveTab] = useState<AdminTab>("general");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [newTagMap, setNewTagMap] = useState<Record<string, string>>({});

  const notify = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  };

  const update = (updater: (prev: SiteContent) => SiteContent) => {
    setContent((prev) => updater(prev));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        content?: SiteContent;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        notify(data.error || "Kayıt sırasında hata oluştu", "error");
        return;
      }

      if (data.content) {
        setContent(data.content);
      }
      setDirty(false);
      notify("Değişiklikler kaydedildi ve canlı siteye yansıtıldı", "success");
    } catch {
      notify("Sunucuya bağlanılamadı, tekrar deneyin", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-[#161719]">
      {/* Sticky top bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCDAD3] bg-[#FAF9F6]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {content.general.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={content.general.logoUrl}
                alt={content.general.companyName}
                className="h-8 w-8 shrink-0 object-contain"
              />
            ) : (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[#1B1C1E]">
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path d="M4 18L10 6H14L20 18H16.2L12 9.4L7.8 18H4Z" fill="#F4F3EF" />
                  <rect x="9" y="14.5" width="6" height="2.5" fill="#D95D24" />
                </svg>
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-semibold leading-none">
                {content.general.companyName} Yönetim
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#6E7175]">
                {storageMode === "blob" ? "Depolama: Vercel Blob" : "Depolama: Yerel JSON"}
                {dirty ? " · Kaydedilmemiş değişiklik var" : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 text-[13px] font-medium text-[#161719] transition-colors duration-150 hover:border-[#1B1C1E]"
            >
              <span className="hidden sm:inline">Canlı siteyi gör</span>
              <ExternalLink className="h-4 w-4 text-[#4F5256]" strokeWidth={1.5} />
            </a>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex h-9 items-center gap-2 rounded-[6px] bg-[#1B1C1E] px-4 text-[13px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#D95D24] disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" strokeWidth={1.5} />
              <span>{saving ? "Kaydediliyor..." : "Değişiklikleri kaydet"}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Çıkış yap"
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 text-[13px] text-[#4F5256] transition-colors duration-150 hover:border-[#1B1C1E] hover:text-[#161719] cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden lg:inline">Çıkış yap</span>
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="border-t border-[#DCDAD3] bg-[#F4F3EF]">
          <div className="mx-auto flex max-w-[1440px] overflow-x-auto px-4 md:px-6 lg:px-8">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 border-b-2 px-4 py-3 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? "border-[#D95D24] text-[#161719]"
                      : "border-transparent text-[#6E7175] hover:text-[#161719]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Toast notification */}
      {toast ? (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 rounded-[6px] border px-4 py-3 text-sm font-medium ${
            toast.type === "success"
              ? "border-[#16A34A]/30 bg-[#1B1C1E] text-[#F4F3EF]"
              : "border-[#DC2626]/40 bg-[#DC2626] text-white"
          }`}
        >
          {toast.message}
        </div>
      ) : null}

      <main className="mx-auto max-w-[1440px] px-4 py-8 md:px-6 lg:px-8">
        {/* TAB 1: General & Contact */}
        {activeTab === "general" ? (
          <div className="space-y-6">
            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-5">
              <h2 className="font-display text-lg font-medium">Kurumsal kimlik ve duyuru</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Firma adı</label>
                  <input
                    className={inputClass}
                    value={content.general.companyName}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, companyName: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Alt başlık</label>
                  <input
                    className={inputClass}
                    value={content.general.tagline}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, tagline: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <ImageUploadField
                label="Kurumsal logo (boş bırakılırsa tipografik wordmark gösterilir)"
                value={content.general.logoUrl}
                onChange={(url) =>
                  update((prev) => ({
                    ...prev,
                    general: { ...prev.general, logoUrl: url },
                  }))
                }
                previewClassName="h-14 w-36"
                onNotify={notify}
              />

              <div>
                <label className={labelClass}>
                  Üst duyuru bandı (boş bırakılırsa sitede gizlenir)
                </label>
                <input
                  className={inputClass}
                  value={content.general.announcement}
                  onChange={(e) =>
                    update((prev) => ({
                      ...prev,
                      general: { ...prev.general, announcement: e.target.value },
                    }))
                  }
                  placeholder="Örn. Pazar günleri hariç 08:00–19:00 arası hizmet vermekteyiz"
                />
              </div>
            </section>

            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-5">
              <h2 className="font-display text-lg font-medium">Telefon, WhatsApp ve adres</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Sabit telefon</label>
                  <input
                    className={inputClass}
                    value={content.general.phoneLandline}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, phoneLandline: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Cep telefonu</label>
                  <input
                    className={inputClass}
                    value={content.general.phoneMobile}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, phoneMobile: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>E-posta</label>
                  <input
                    className={inputClass}
                    value={content.general.email}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, email: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>WhatsApp numarası (90 ile)</label>
                  <input
                    className={inputClass}
                    value={content.general.whatsappNumber}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, whatsappNumber: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>WhatsApp hazır mesajı</label>
                  <input
                    className={inputClass}
                    value={content.general.whatsappMessage}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, whatsappMessage: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="md:col-span-2">
                  <label className={labelClass}>Sokak / mahalle / no</label>
                  <input
                    className={inputClass}
                    value={content.general.address}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, address: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>İlçe</label>
                  <input
                    className={inputClass}
                    value={content.general.district}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, district: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>İl / Posta kodu</label>
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      value={content.general.city}
                      onChange={(e) =>
                        update((prev) => ({
                          ...prev,
                          general: { ...prev.general, city: e.target.value },
                        }))
                      }
                    />
                    <input
                      className={`${inputClass} w-28 font-mono`}
                      value={content.general.postalCode}
                      onChange={(e) =>
                        update((prev) => ({
                          ...prev,
                          general: { ...prev.general, postalCode: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Google Haritalar yol tarifi linki</label>
                  <input
                    className={`${inputClass} font-mono text-xs`}
                    value={content.general.googleMapsUrl}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, googleMapsUrl: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Google Haritalar embed URL</label>
                  <input
                    className={`${inputClass} font-mono text-xs`}
                    value={content.general.googleMapsEmbedUrl}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, googleMapsEmbedUrl: e.target.value },
                      }))
                    }
                  />
                  <p className="mt-1.5 font-mono text-[11px] text-[#6E7175]">
                    Normal Google Haritalar bağlantısı veya iframe kodu yapıştırabilirsiniz, otomatik olarak haritaya dönüştürülür
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Koordinat etiketi</label>
                  <input
                    className={`${inputClass} font-mono text-xs`}
                    value={content.general.coordinatesLabel}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, coordinatesLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Enlem (Latitude)</label>
                  <input
                    type="number"
                    step="0.0001"
                    className={`${inputClass} font-mono text-xs`}
                    value={content.general.latitude}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, latitude: Number(e.target.value) },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Boylam (Longitude)</label>
                  <input
                    type="number"
                    step="0.0001"
                    className={`${inputClass} font-mono text-xs`}
                    value={content.general.longitude}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        general: { ...prev.general, longitude: Number(e.target.value) },
                      }))
                    }
                  />
                </div>
              </div>
            </section>

            {/* Working Hours */}
            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-4">
              <h2 className="font-display text-lg font-medium">Haftalık çalışma saatleri</h2>
              <div className="divide-y divide-[#DCDAD3] border-t border-b border-[#DCDAD3]">
                {content.general.workingHours.map((item, idx) => (
                  <div
                    key={item.dayIndex}
                    className="grid grid-cols-1 items-center gap-3 py-3 sm:grid-cols-12"
                  >
                    <span className="text-sm font-medium sm:col-span-3">{item.day}</span>
                    <div className="flex items-center gap-2 sm:col-span-3">
                      <input
                        type="checkbox"
                        checked={item.closed}
                        id={`closed-${item.dayIndex}`}
                        onChange={(e) =>
                          update((prev) => {
                            const hours = [...prev.general.workingHours];
                            hours[idx] = { ...hours[idx], closed: e.target.checked };
                            return { ...prev, general: { ...prev.general, workingHours: hours } };
                          })
                        }
                      />
                      <label htmlFor={`closed-${item.dayIndex}`} className="text-sm text-[#4F5256]">
                        Kapalı
                      </label>
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-6">
                      <input
                        type="time"
                        disabled={item.closed}
                        className={`${inputClass} font-mono text-xs disabled:opacity-40`}
                        value={item.open}
                        onChange={(e) =>
                          update((prev) => {
                            const hours = [...prev.general.workingHours];
                            hours[idx] = { ...hours[idx], open: e.target.value };
                            return { ...prev, general: { ...prev.general, workingHours: hours } };
                          })
                        }
                      />
                      <span className="text-[#6E7175]">–</span>
                      <input
                        type="time"
                        disabled={item.closed}
                        className={`${inputClass} font-mono text-xs disabled:opacity-40`}
                        value={item.close}
                        onChange={(e) =>
                          update((prev) => {
                            const hours = [...prev.general.workingHours];
                            hours[idx] = { ...hours[idx], close: e.target.value };
                            return { ...prev, general: { ...prev.general, workingHours: hours } };
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Access notes */}
            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-medium">Ulaşım ve yükleme notları</h2>
                <button
                  type="button"
                  onClick={() =>
                    update((prev) => ({
                      ...prev,
                      general: {
                        ...prev.general,
                        accessNotes: [...prev.general.accessNotes, "Yeni ulaşım notu"],
                      },
                    }))
                  }
                  className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 text-xs font-medium cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Satır ekle</span>
                </button>
              </div>
              <div className="space-y-2.5">
                {content.general.accessNotes.map((note, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      className={inputClass}
                      value={note}
                      onChange={(e) =>
                        update((prev) => {
                          const notes = [...prev.general.accessNotes];
                          notes[idx] = e.target.value;
                          return { ...prev, general: { ...prev.general, accessNotes: notes } };
                        })
                      }
                    />
                    <button
                      type="button"
                      aria-label="Notu sil"
                      onClick={() =>
                        update((prev) => ({
                          ...prev,
                          general: {
                            ...prev.general,
                            accessNotes: prev.general.accessNotes.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-[#DCDAD3] text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* SEO & Search Appearance */}
            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-medium">SEO ve arama görünümü</h2>
                <p className="mt-1 text-sm text-[#6E7175]">
                  Google ve sosyal medya paylaşımlarında görünen başlık, açıklama ve doğrulama ayarları
                </p>
              </div>

              {(() => {
                const currentTitle = content.seo.seoTitle ?? content.seo.metaTitle ?? "";
                const currentDesc = content.seo.seoDescription ?? content.seo.metaDescription ?? "";
                const previewDomain = (content.seo.siteUrl || "https://atkayyapi.com").replace(/^https?:\/\//i, "").replace(/\/+$/, "");
                const titleOk = currentTitle.length >= 50 && currentTitle.length <= 60;
                const descOk = currentDesc.length >= 140 && currentDesc.length <= 155;

                return (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <label className="text-[13px] font-medium text-[#161719]">
                          SEO başlığı
                        </label>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            titleOk ? "text-[#16A34A]" : "text-[#6E7175]"
                          }`}
                        >
                          {currentTitle.length} karakter (önerilen: 50–60)
                        </span>
                      </div>
                      <input
                        className={inputClass}
                        value={currentTitle}
                        onChange={(e) =>
                          update((prev) => ({
                            ...prev,
                            seo: {
                              ...prev.seo,
                              seoTitle: e.target.value,
                              metaTitle: e.target.value,
                            },
                          }))
                        }
                        placeholder="Atkay Yapı | Darıca Yapı Market, Hırdavat ve İnşaat Malzemeleri"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <label className="text-[13px] font-medium text-[#161719]">
                          SEO açıklaması
                        </label>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            descOk ? "text-[#16A34A]" : "text-[#6E7175]"
                          }`}
                        >
                          {currentDesc.length} karakter (önerilen: 140–155)
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        className={textareaClass}
                        value={currentDesc}
                        onChange={(e) =>
                          update((prev) => ({
                            ...prev,
                            seo: {
                              ...prev.seo,
                              seoDescription: e.target.value,
                              metaDescription: e.target.value,
                            },
                          }))
                        }
                        placeholder="Darıca ve Gebze bölgesinin yapı marketi Atkay Yapı..."
                      />
                    </div>

                    {/* Google Search Preview */}
                    <div className="rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] p-4">
                      <p className="font-mono text-[11px] text-[#6E7175]">
                        Google arama önizlemesi
                      </p>
                      <div className="mt-2.5 space-y-1">
                        <p className="font-mono text-xs text-[#4F5256]">{previewDomain}</p>
                        <p className="text-[17px] font-medium leading-snug text-[#1A0DAB]">
                          {currentTitle || "Atkay Yapı | Darıca Yapı Market"}
                        </p>
                        <p className="line-clamp-2 text-[13px] leading-relaxed text-[#4F5256]">
                          {currentDesc || "Darıca ve Gebze bölgesinde yapı market ve tedarik merkezi."}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Google doğrulama kodu (Search Console, opsiyonel)
                      </label>
                      <input
                        className={`${inputClass} font-mono text-xs`}
                        value={content.seo.googleSiteVerification ?? ""}
                        onChange={(e) =>
                          update((prev) => ({
                            ...prev,
                            seo: {
                              ...prev.seo,
                              googleSiteVerification: e.target.value,
                            },
                          }))
                        }
                        placeholder="Örn. AbCdEf123456..."
                      />
                      <p className="mt-1.5 font-mono text-[11px] text-[#6E7175]">
                        Doluysa ana sayfa head bölümüne google-site-verification meta etiketi eklenir
                      </p>
                    </div>
                  </>
                );
              })()}
            </section>
          </div>
        ) : null}

        {/* TAB 2: Hero & About */}
        {activeTab === "hero" ? (
          <div className="space-y-6">
            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-5">
              <h2 className="font-display text-lg font-medium">Hero bölümü</h2>
              <div>
                <label className={labelClass}>Üst konum satırı</label>
                <input
                  className={inputClass}
                  value={content.hero.eyebrow}
                  onChange={(e) =>
                    update((prev) => ({ ...prev, hero: { ...prev.hero, eyebrow: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Ana başlık</label>
                <input
                  className={inputClass}
                  value={content.hero.headline}
                  onChange={(e) =>
                    update((prev) => ({ ...prev, hero: { ...prev.hero, headline: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Alt açıklama</label>
                <textarea
                  rows={3}
                  className={textareaClass}
                  value={content.hero.subheadline}
                  onChange={(e) =>
                    update((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, subheadline: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Birincil buton metni</label>
                  <input
                    className={inputClass}
                    value={content.hero.primaryCtaLabel}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, primaryCtaLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>İkincil buton metni</label>
                  <input
                    className={inputClass}
                    value={content.hero.secondaryCtaLabel}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, secondaryCtaLabel: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </section>

            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-5">
              <h2 className="font-display text-lg font-medium">Hakkımızda ve hedef kitle blokları</h2>
              <div>
                <label className={labelClass}>Kurumsal manifesto (ScrollReveal)</label>
                <textarea
                  rows={4}
                  className={textareaClass}
                  value={content.about.manifesto}
                  onChange={(e) =>
                    update((prev) => ({
                      ...prev,
                      about: { ...prev.about, manifesto: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {(["individual", "professional"] as const).map((key) => {
                  const block = content.about[key];
                  return (
                    <div
                      key={key}
                      className="space-y-3 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] p-4"
                    >
                      <p className="font-mono text-xs text-[#B84714]">
                        {key === "individual" ? "Bireysel blok" : "Profesyonel / usta blok"}
                      </p>
                      <input
                        className={inputClass}
                        value={block.title}
                        onChange={(e) =>
                          update((prev) => ({
                            ...prev,
                            about: {
                              ...prev.about,
                              [key]: { ...prev.about[key], title: e.target.value },
                            },
                          }))
                        }
                        placeholder="Başlık"
                      />
                      <input
                        className={inputClass}
                        value={block.subtitle}
                        onChange={(e) =>
                          update((prev) => ({
                            ...prev,
                            about: {
                              ...prev.about,
                              [key]: { ...prev.about[key], subtitle: e.target.value },
                            },
                          }))
                        }
                        placeholder="Alt etiket"
                      />
                      <textarea
                        rows={3}
                        className={textareaClass}
                        value={block.description}
                        onChange={(e) =>
                          update((prev) => ({
                            ...prev,
                            about: {
                              ...prev.about,
                              [key]: { ...prev.about[key], description: e.target.value },
                            },
                          }))
                        }
                        placeholder="Açıklama"
                      />
                      <label className="block text-xs font-medium text-[#4F5256]">
                        Maddeler (her satıra bir madde)
                      </label>
                      <textarea
                        rows={3}
                        className={textareaClass}
                        value={block.points.join("\n")}
                        onChange={(e) =>
                          update((prev) => ({
                            ...prev,
                            about: {
                              ...prev.about,
                              [key]: {
                                ...prev.about[key],
                                points: e.target.value.split("\n"),
                              },
                            },
                          }))
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* CountUp stats */}
            <section className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-medium">Ölçek istatistikleri (CountUp)</h2>
                <button
                  type="button"
                  onClick={() => {
                    const next: StatItem = {
                      id: `stat-${Date.now()}`,
                      value: 100,
                      suffix: "+",
                      label: "Yeni metrik",
                      note: "",
                    };
                    update((prev) => ({
                      ...prev,
                      about: { ...prev.about, stats: [...prev.about.stats, next] },
                    }));
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-3 text-xs font-medium cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Metrik ekle</span>
                </button>
              </div>
              <div className="space-y-3">
                {content.about.stats.map((stat, idx) => (
                  <div
                    key={stat.id}
                    className="grid grid-cols-1 items-center gap-2 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] p-3 sm:grid-cols-12"
                  >
                    <input
                      type="number"
                      className={`${inputClass} font-mono sm:col-span-2`}
                      value={stat.value}
                      onChange={(e) =>
                        update((prev) => {
                          const stats = [...prev.about.stats];
                          stats[idx] = { ...stats[idx], value: Number(e.target.value) };
                          return { ...prev, about: { ...prev.about, stats } };
                        })
                      }
                    />
                    <input
                      className={`${inputClass} font-mono sm:col-span-1`}
                      value={stat.suffix}
                      placeholder="+"
                      onChange={(e) =>
                        update((prev) => {
                          const stats = [...prev.about.stats];
                          stats[idx] = { ...stats[idx], suffix: e.target.value };
                          return { ...prev, about: { ...prev.about, stats } };
                        })
                      }
                    />
                    <input
                      className={`${inputClass} sm:col-span-4`}
                      value={stat.label}
                      placeholder="Başlık"
                      onChange={(e) =>
                        update((prev) => {
                          const stats = [...prev.about.stats];
                          stats[idx] = { ...stats[idx], label: e.target.value };
                          return { ...prev, about: { ...prev.about, stats } };
                        })
                      }
                    />
                    <input
                      className={`${inputClass} sm:col-span-4`}
                      value={stat.note ?? ""}
                      placeholder="Kısa not"
                      onChange={(e) =>
                        update((prev) => {
                          const stats = [...prev.about.stats];
                          stats[idx] = { ...stats[idx], note: e.target.value };
                          return { ...prev, about: { ...prev.about, stats } };
                        })
                      }
                    />
                    <button
                      type="button"
                      aria-label="Metriği sil"
                      onClick={() =>
                        update((prev) => ({
                          ...prev,
                          about: {
                            ...prev.about,
                            stats: prev.about.stats.filter((s) => s.id !== stat.id),
                          },
                        }))
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#DCDAD3] text-[#B91C1C] sm:col-span-1 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {/* TAB 3: Departments */}
        {activeTab === "departments" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#4F5256]">
                Reyon sırasını değiştirebilir, pasif yapabilir veya alt malzeme etiketlerini güncelleyebilirsiniz
              </p>
              <button
                type="button"
                onClick={() => {
                  const nextNum = content.departments.length + 1;
                  const newDept: DepartmentItem = {
                    id: `dept-${Date.now()}`,
                    code: String(nextNum).padStart(2, "0"),
                    title: "Yeni reyon",
                    summary: "",
                    tags: [],
                    imageUrl: "",
                    active: true,
                    order: nextNum,
                  };
                  update((prev) => ({
                    ...prev,
                    departments: [...prev.departments, newDept],
                  }));
                }}
                className="inline-flex h-9 items-center gap-2 rounded-[6px] bg-[#1B1C1E] px-4 text-[13px] font-medium text-[#F4F3EF] cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                <span>Yeni reyon ekle</span>
              </button>
            </div>

            {content.departments.map((dept, idx) => (
              <div
                key={dept.id}
                className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCDAD3] pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs tabular-nums text-[#B84714]">
                      {dept.code}
                    </span>
                    <span className="font-display text-base font-medium">{dept.title}</span>
                    {!dept.active ? (
                      <span className="rounded-[4px] bg-[#ECEAE3] px-2 py-0.5 font-mono text-[11px] text-[#6E7175]">
                        Pasif
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="mr-2 inline-flex items-center gap-1.5 text-xs text-[#4F5256]">
                      <input
                        type="checkbox"
                        checked={dept.active}
                        onChange={(e) =>
                          update((prev) => {
                            const list = [...prev.departments];
                            list[idx] = { ...list[idx], active: e.target.checked };
                            return { ...prev, departments: list };
                          })
                        }
                      />
                      Aktif
                    </label>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        update((prev) => ({
                          ...prev,
                          departments: moveItem(prev.departments, idx, -1).map((d, i) => ({
                            ...d,
                            order: i + 1,
                          })),
                        }))
                      }
                      aria-label="Yukarı taşı"
                      className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCDAD3] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === content.departments.length - 1}
                      onClick={() =>
                        update((prev) => ({
                          ...prev,
                          departments: moveItem(prev.departments, idx, 1).map((d, i) => ({
                            ...d,
                            order: i + 1,
                          })),
                        }))
                      }
                      aria-label="Aşağı taşı"
                      className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCDAD3] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        update((prev) => ({
                          ...prev,
                          departments: prev.departments
                            .filter((d) => d.id !== dept.id)
                            .map((d, i) => ({ ...d, order: i + 1 })),
                        }))
                      }
                      aria-label="Reyonu sil"
                      className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCDAD3] text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-2">
                    <label className={labelClass}>Kod</label>
                    <input
                      className={`${inputClass} font-mono`}
                      value={dept.code}
                      onChange={(e) =>
                        update((prev) => {
                          const list = [...prev.departments];
                          list[idx] = { ...list[idx], code: e.target.value };
                          return { ...prev, departments: list };
                        })
                      }
                    />
                  </div>
                  <div className="md:col-span-10">
                    <label className={labelClass}>Reyon adı</label>
                    <input
                      className={inputClass}
                      value={dept.title}
                      onChange={(e) =>
                        update((prev) => {
                          const list = [...prev.departments];
                          list[idx] = { ...list[idx], title: e.target.value };
                          return { ...prev, departments: list };
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Kısa kapsam açıklaması</label>
                  <textarea
                    rows={2}
                    className={textareaClass}
                    value={dept.summary}
                    onChange={(e) =>
                      update((prev) => {
                        const list = [...prev.departments];
                        list[idx] = { ...list[idx], summary: e.target.value };
                        return { ...prev, departments: list };
                      })
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Alt malzeme etiketleri</label>
                  <div className="flex flex-wrap gap-2">
                    {dept.tags.map((tag, tagIdx) => (
                      <span
                        key={`${tag}-${tagIdx}`}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#DCDAD3] bg-[#F4F3EF] px-2.5 py-1 text-xs"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() =>
                            update((prev) => {
                              const list = [...prev.departments];
                              list[idx] = {
                                ...list[idx],
                                tags: list[idx].tags.filter((_, i) => i !== tagIdx),
                              };
                              return { ...prev, departments: list };
                            })
                          }
                          aria-label={`${tag} etiketini sil`}
                          className="text-[#6E7175] hover:text-[#B91C1C] cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-2.5 flex gap-2 max-w-md">
                    <input
                      className={inputClass}
                      placeholder="Yeni alt grup yazın"
                      value={newTagMap[dept.id] ?? ""}
                      onChange={(e) =>
                        setNewTagMap((prev) => ({ ...prev, [dept.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key !== "Enter") return;
                        e.preventDefault();
                        const val = (newTagMap[dept.id] ?? "").trim();
                        if (!val) return;
                        update((prev) => {
                          const list = [...prev.departments];
                          list[idx] = { ...list[idx], tags: [...list[idx].tags, val] };
                          return { ...prev, departments: list };
                        });
                        setNewTagMap((prev) => ({ ...prev, [dept.id]: "" }));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = (newTagMap[dept.id] ?? "").trim();
                        if (!val) return;
                        update((prev) => {
                          const list = [...prev.departments];
                          list[idx] = { ...list[idx], tags: [...list[idx].tags, val] };
                          return { ...prev, departments: list };
                        });
                        setNewTagMap((prev) => ({ ...prev, [dept.id]: "" }));
                      }}
                      className="h-10 shrink-0 rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] px-4 text-xs font-medium cursor-pointer"
                    >
                      Ekle
                    </button>
                  </div>
                </div>

                <ImageUploadField
                  label="Reyon görseli"
                  value={dept.imageUrl}
                  onChange={(url) =>
                    update((prev) => {
                      const list = [...prev.departments];
                      list[idx] = { ...list[idx], imageUrl: url };
                      return { ...prev, departments: list };
                    })
                  }
                  previewClassName="h-20 w-32"
                  onNotify={notify}
                />
              </div>
            ))}
          </div>
        ) : null}

        {/* TAB 4: Brands */}
        {activeTab === "brands" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#4F5256]">
                Logo dosyası yüklenmeyen markalar tipografik endüstriyel rozet olarak gösterilir
              </p>
              <button
                type="button"
                onClick={() => {
                  const newBrand: BrandItem = {
                    id: `brand-${Date.now()}`,
                    name: "Yeni marka",
                    category: "",
                    logoUrl: "",
                    active: true,
                    order: content.brands.length + 1,
                  };
                  update((prev) => ({
                    ...prev,
                    brands: [...prev.brands, newBrand],
                  }));
                }}
                className="inline-flex h-9 items-center gap-2 rounded-[6px] bg-[#1B1C1E] px-4 text-[13px] font-medium text-[#F4F3EF] cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                <span>Marka ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {content.brands.map((brand, idx) => (
                <div
                  key={brand.id}
                  className="rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#DCDAD3] pb-3">
                    <span className="font-display text-base font-medium">{brand.name}</span>
                    <div className="flex items-center gap-1.5">
                      <label className="mr-2 inline-flex items-center gap-1.5 text-xs text-[#4F5256]">
                        <input
                          type="checkbox"
                          checked={brand.active}
                          onChange={(e) =>
                            update((prev) => {
                              const list = [...prev.brands];
                              list[idx] = { ...list[idx], active: e.target.checked };
                              return { ...prev, brands: list };
                            })
                          }
                        />
                        Aktif
                      </label>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          update((prev) => ({
                            ...prev,
                            brands: moveItem(prev.brands, idx, -1).map((b, i) => ({
                              ...b,
                              order: i + 1,
                            })),
                          }))
                        }
                        aria-label="Yukarı taşı"
                        className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCDAD3] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === content.brands.length - 1}
                        onClick={() =>
                          update((prev) => ({
                            ...prev,
                            brands: moveItem(prev.brands, idx, 1).map((b, i) => ({
                              ...b,
                              order: i + 1,
                            })),
                          }))
                        }
                        aria-label="Aşağı taşı"
                        className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCDAD3] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          update((prev) => ({
                            ...prev,
                            brands: prev.brands
                              .filter((b) => b.id !== brand.id)
                              .map((b, i) => ({ ...b, order: i + 1 })),
                          }))
                        }
                        aria-label="Markayı sil"
                        className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCDAD3] text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Marka adı</label>
                      <input
                        className={inputClass}
                        value={brand.name}
                        onChange={(e) =>
                          update((prev) => {
                            const list = [...prev.brands];
                            list[idx] = { ...list[idx], name: e.target.value };
                            return { ...prev, brands: list };
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Kategori notu</label>
                      <input
                        className={inputClass}
                        value={brand.category ?? ""}
                        onChange={(e) =>
                          update((prev) => {
                            const list = [...prev.brands];
                            list[idx] = { ...list[idx], category: e.target.value };
                            return { ...prev, brands: list };
                          })
                        }
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    label="Marka logosu"
                    value={brand.logoUrl}
                    onChange={(url) =>
                      update((prev) => {
                        const list = [...prev.brands];
                        list[idx] = { ...list[idx], logoUrl: url };
                        return { ...prev, brands: list };
                      })
                    }
                    previewClassName="h-14 w-28"
                    onNotify={notify}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
