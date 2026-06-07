"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

const BRANDS = ["BMW", "Mercedes-Benz", "Toyota", "Honda", "Volkswagen", "Ford",
  "Audi", "Hyundai", "Kia", "Nissan", "Mazda", "Volvo", "Renault", "Peugeot"];
const FUELS = ["Benzin", "Dizel", "Hibrit", "Elektrik", "LPG"];

const inputStyle = {
  width: "100%", padding: "9px 12px",
  border: "1px solid #E2E8F0", borderRadius: "8px",
  background: "#FFFFFF", color: "#0F172A",
  fontSize: "13px", outline: "none",
};

export default function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [brand, setBrand]       = useState(searchParams.get("brand")    || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minYear, setMinYear]   = useState(searchParams.get("minYear")  || "");
  const [maxYear, setMaxYear]   = useState(searchParams.get("maxYear")  || "");
  const [fuel, setFuel]         = useState(searchParams.get("fuel")     || "");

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
    <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "16px", marginBottom: "24px" }}>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <select value={brand} onChange={(e) => setBrand(e.target.value)} style={{ ...inputStyle, gridColumn: "span 2 / span 2" }} className="sm:col-span-1">
          <option value="">Tüm Markalar</option>
          {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <select value={fuel} onChange={(e) => setFuel(e.target.value)} style={inputStyle}>
          <option value="">Yakıt Türü</option>
          {FUELS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <input type="number" placeholder="Min Yıl" value={minYear} onChange={(e) => setMinYear(e.target.value)} min="1990" max="2025" style={inputStyle} />
        <input type="number" placeholder="Max Yıl"  value={maxYear}  onChange={(e) => setMaxYear(e.target.value)}  min="1990" max="2025" style={inputStyle} />
        <input type="number" placeholder="Min Fiyat" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} style={inputStyle} />
        <input type="number" placeholder="Max Fiyat" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={inputStyle} />
      </div>
      <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
        <button
          onClick={applyFilters}
          style={{ background: "#DC2626", color: "white", border: "none", borderRadius: "8px", padding: "9px 20px", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}
          className="hover:opacity-90 transition-opacity"
        >
          Filtrele
        </button>
        {hasFilters && (
          <button
            onClick={clearFilters}
            style={{ background: "#F1F5F9", color: "#64748B", border: "1px solid #E2E8F0", borderRadius: "8px", padding: "9px 16px", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}
          >
            Temizle
          </button>
        )}
      </div>
    </div>
  );
}
