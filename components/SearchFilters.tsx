"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

const BRANDS = ["", "BMW", "Mercedes-Benz", "Toyota", "Honda", "Volkswagen", "Ford",
  "Audi", "Hyundai", "Kia", "Nissan", "Mazda", "Volvo", "Renault", "Peugeot"];

const FUEL_TYPES = ["", "Benzin", "Dizel", "Hibrit", "Elektrik", "LPG"];

export default function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [brand,    setBrand]    = useState(searchParams.get("brand")    || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minYear,  setMinYear]  = useState(searchParams.get("minYear")  || "");
  const [maxYear,  setMaxYear]  = useState(searchParams.get("maxYear")  || "");
  const [fuel,     setFuel]     = useState(searchParams.get("fuel")     || "");

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (brand)    params.set("brand",    brand);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (minYear)  params.set("minYear",  minYear);
    if (maxYear)  params.set("maxYear",  maxYear);
    if (fuel)     params.set("fuel",     fuel);
    router.push(`/?${params.toString()}`);
  }, [brand, minPrice, maxPrice, minYear, maxYear, fuel, router]);

  const clearFilters = () => {
    setBrand(""); setMinPrice(""); setMaxPrice("");
    setMinYear(""); setMaxYear(""); setFuel("");
    router.push("/");
  };

  const hasFilters = brand || minPrice || maxPrice || minYear || maxYear || fuel;

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm border border-white/10 rounded-2xl p-5 mb-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Marka */}
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors col-span-2 sm:col-span-1"
        >
          <option value="">🏷️ Tüm Markalar</option>
          {BRANDS.slice(1).map((b) => <option key={b} value={b}>{b}</option>)}
        </select>

        {/* Yakıt */}
        <select
          value={fuel}
          onChange={(e) => setFuel(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
        >
          {FUEL_TYPES.map((f) => <option key={f} value={f}>{f || "⛽ Yakıt"}</option>)}
        </select>

        {/* Yıl aralığı */}
        <div className="flex gap-1">
          <input
            type="number"
            placeholder="Min Yıl"
            value={minYear}
            onChange={(e) => setMinYear(e.target.value)}
            min="1990" max="2025"
            className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="flex gap-1">
          <input
            type="number"
            placeholder="Max Yıl"
            value={maxYear}
            onChange={(e) => setMaxYear(e.target.value)}
            min="1990" max="2025"
            className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Fiyat aralığı */}
        <input
          type="number"
          placeholder="Min Fiyat"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
        />
        <input
          type="number"
          placeholder="Max Fiyat"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* Butonlar */}
      <div className="flex items-center gap-3 mt-3">
        <button
          onClick={applyFilters}
          className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-all hover:scale-[1.02]"
        >
          🔍 Filtrele
        </button>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="px-4 py-2.5 rounded-xl bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm font-semibold transition-colors"
          >
            ✕ Temizle
          </button>
        )}
        {hasFilters && (
          <span className="text-xs text-indigo-400 font-medium">Filtre uygulandı</span>
        )}
      </div>
    </div>
  );
}
