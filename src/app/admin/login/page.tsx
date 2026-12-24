"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error || "Giriş yapılamadı");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Sunucuya bağlanılamadı, tekrar deneyin");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[#F4F3EF] px-4 py-8 text-[#161719]">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[#4F5256] transition-colors duration-150 hover:text-[#161719]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Siteye dön</span>
        </Link>
        <span className="font-mono text-xs text-[#6E7175]">Atkay Yapı Yönetim</span>
      </div>

      <div className="mx-auto w-full max-w-sm rounded-[8px] border border-[#DCDAD3] bg-[#FAF9F6] p-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#1B1C1E] text-[#F4F3EF]">
          <Lock className="h-4 w-4" strokeWidth={1.5} />
        </div>

        <h1 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-[#161719]">
          Yönetim paneli girişi
        </h1>
        <p className="mt-2 text-sm text-[#4F5256]">
          İçerik, reyon, marka ve mağaza görsellerini yönetmek için yönetici şifrenizi girin
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-[13px] font-medium text-[#161719]"
            >
              Yönetici şifresi
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                autoComplete="current-password"
                placeholder="Şifrenizi girin"
                className="h-11 w-full rounded-[6px] border border-[#DCDAD3] bg-[#F4F3EF] pl-3.5 pr-10 text-sm text-[#161719] placeholder:text-[#6E7175] focus:border-[#1B1C1E] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E7175] hover:text-[#161719] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-[6px] border border-[#DC2626]/25 bg-[#DC2626]/8 px-3 py-2 text-[13px] text-[#B91C1C]"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-[6px] bg-[#1B1C1E] text-sm font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#D95D24] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Doğrulanıyor..." : "Giriş yap"}
          </button>
        </form>
      </div>

      <div className="mx-auto w-full max-w-[1440px] text-center font-mono text-xs text-[#6E7175]">
        Darıca, Kocaeli — Veritabanısız içerik yönetimi
      </div>
    </main>
  );
}
