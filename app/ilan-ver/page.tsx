"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

const BRANDS = ["BMW", "Mercedes-Benz", "Toyota", "Honda", "Volkswagen", "Ford",
  "Audi", "Hyundai", "Kia", "Nissan", "Mazda", "Volvo", "Renault", "Peugeot", "Diğer"];
const FUELS = ["Benzin", "Dizel", "Hibrit", "Elektrik", "LPG"];
const GEARS = ["Otomatik", "Manuel", "Yarı Otomatik", "CVT"];
const BODIES = ["Sedan", "Hatchback", "SUV", "Kombi", "Coupe", "Cabrio", "Pickup"];
const CURRENCIES = [{ value: "GBP", label: "£ GBP (Sterlin)" }, { value: "TRY", label: "₺ TRY (Türk Lirası)" }, { value: "EUR", label: "€ EUR (Euro)" }];

export default function IlanVerPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    brand: "", model: "", year: "", mileage: "",
    price: "", currency: "GBP", fuel_type: "",
    transmission: "", body_type: "", color: "",
    description: "", galeri_email: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/cars", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.error || "Bir hata oluştu.");
          return;
        }
        router.push(`/arac/${data.car.id}`);
      } catch {
        setError("Sunucuya bağlanılamadı. Lütfen tekrar deneyin.");
      }
    });
  };

  const fieldClass = "w-full px-4 py-3 rounded-xl bg-gray-800 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors";
  const labelClass = "block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1.5";

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-2">
          🚗 Ücretsiz <span className="text-indigo-400">İlan Ver</span>
        </h1>
        <p className="text-gray-400 text-sm">Aracınızı binlerce Kıbrıs&apos;lı alıcıya gösterin.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Galeri e-posta */}
        <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-4">
          <label className={labelClass}>Hesap E-postası</label>
          <input name="galeri_email" placeholder="galeri@email.com" value={form.galeri_email} onChange={handleChange} type="email" className={fieldClass} required />
          <p className="text-xs text-gray-600 mt-1.5">Galeri hesabınızın e-postası. Bireysel için de geçerlidir.</p>
        </div>

        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5 space-y-4">
          <p className="text-sm font-bold text-white">Araç Bilgileri</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className={labelClass}>Marka *</label>
              <select name="brand" value={form.brand} onChange={handleChange} className={fieldClass} required>
                <option value="">Seçin</option>
                {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className={labelClass}>Model *</label>
              <input name="model" placeholder="320i, Corolla, Golf..." value={form.model} onChange={handleChange} className={fieldClass} required />
            </div>
            <div>
              <label className={labelClass}>Yıl *</label>
              <input name="year" type="number" placeholder="2020" min="1990" max="2025" value={form.year} onChange={handleChange} className={fieldClass} required />
            </div>
            <div>
              <label className={labelClass}>Kilometre</label>
              <input name="mileage" type="number" placeholder="50000" value={form.mileage} onChange={handleChange} className={fieldClass} />
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5 space-y-4">
          <p className="text-sm font-bold text-white">Fiyat</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Fiyat *</label>
              <input name="price" type="number" placeholder="25000" value={form.price} onChange={handleChange} className={fieldClass} required />
            </div>
            <div>
              <label className={labelClass}>Döviz</label>
              <select name="currency" value={form.currency} onChange={handleChange} className={fieldClass}>
                {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5 space-y-4">
          <p className="text-sm font-bold text-white">Teknik Detaylar</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Yakıt Tipi</label>
              <select name="fuel_type" value={form.fuel_type} onChange={handleChange} className={fieldClass}>
                <option value="">Seçin</option>
                {FUELS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Vites</label>
              <select name="transmission" value={form.transmission} onChange={handleChange} className={fieldClass}>
                <option value="">Seçin</option>
                {GEARS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Kasa Tipi</label>
              <select name="body_type" value={form.body_type} onChange={handleChange} className={fieldClass}>
                <option value="">Seçin</option>
                {BODIES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Renk</label>
              <input name="color" placeholder="Siyah, Beyaz..." value={form.color} onChange={handleChange} className={fieldClass} />
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5">
          <label className={labelClass}>Açıklama</label>
          <textarea name="description" rows={4} placeholder="Araç hakkında detaylı bilgi verin..." value={form.description} onChange={handleChange} className={fieldClass + " resize-none"} />
        </div>

        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            ❌ {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-lg transition-all hover:scale-[1.01] hover:shadow-xl hover:shadow-indigo-500/20"
        >
          {isPending ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              İlan Yayınlanıyor...
            </>
          ) : (
            "🚗 İlanı Yayınla"
          )}
        </button>
      </form>
    </div>
  );
}
