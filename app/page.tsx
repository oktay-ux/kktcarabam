import { prisma } from "@/lib/prisma";
import CarCard from "@/components/CarCard";
import Link from "next/link";
import { Suspense } from "react";
import SearchFilters from "@/components/SearchFilters";

interface SearchParams {
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  minYear?: string;
  maxYear?: string;
  fuel?: string;
}

async function getCars(filters: SearchParams) {
  return prisma.car.findMany({
    where: {
      is_active: true,
      ...(filters.brand && { brand: { contains: filters.brand, mode: "insensitive" } }),
      ...(filters.fuel && { fuel_type: { contains: filters.fuel, mode: "insensitive" } }),
      ...(filters.minPrice || filters.maxPrice ? {
        price: {
          ...(filters.minPrice ? { gte: Number(filters.minPrice) } : {}),
          ...(filters.maxPrice ? { lte: Number(filters.maxPrice) } : {}),
        },
      } : {}),
      ...(filters.minYear || filters.maxYear ? {
        year: {
          ...(filters.minYear ? { gte: Number(filters.minYear) } : {}),
          ...(filters.maxYear ? { lte: Number(filters.maxYear) } : {}),
        },
      } : {}),
    },
    include: {
      user: { select: { id: true, name: true, username: true, role: true, is_verified: true } },
      _count: { select: { comments: true, likes: true } },
    },
    orderBy: { created_at: "desc" },
  });
}

async function getStats() {
  const [totalCars, totalGaleri] = await Promise.all([
    prisma.car.count({ where: { is_active: true } }),
    prisma.user.count({ where: { role: "galeri", is_verified: true } }),
  ]);
  return { totalCars, totalGaleri };
}

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const filters = await searchParams;
  const [cars, stats] = await Promise.all([getCars(filters), getStats()]);
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0" }}>
        <div className="max-w-7xl mx-auto px-4 py-14">
          <div className="max-w-2xl">
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              background: "#FEF2F2", color: "#DC2626",
              padding: "4px 12px", borderRadius: "20px",
              fontSize: "13px", fontWeight: 600, marginBottom: "20px",
            }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#DC2626", display: "inline-block" }} />
              Kıbrıs&apos;ın Araç Platformu
            </div>

            <h1 style={{ color: "#0F172A", fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 900, lineHeight: 1.1, marginBottom: "16px" }}>
              Hayalindeki Arabayı<br />
              <span style={{ color: "#DC2626" }}>KKTC&apos;de Bul</span>
            </h1>
            <p style={{ color: "#64748B", fontSize: "18px", marginBottom: "32px", lineHeight: 1.6 }}>
              Güvenilir galerilerden satılık araçlar. Hızlı, güvenli ve kolay.
            </p>

            {/* İstatistikler */}
            <div style={{ display: "flex", gap: "32px", marginBottom: "32px" }}>
              {[
                { value: `${stats.totalCars}+`, label: "Aktif İlan" },
                { value: `${stats.totalGaleri}+`, label: "Doğrulanmış Galeri" },
                { value: "KKTC", label: "Kuzey Kıbrıs" },
              ].map((s) => (
                <div key={s.label}>
                  <div style={{ color: "#DC2626", fontWeight: 800, fontSize: "24px" }}>{s.value}</div>
                  <div style={{ color: "#94A3B8", fontSize: "13px" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 flex-wrap">
              <Link
                href="/ilan-ver"
                style={{ background: "#DC2626", color: "white", borderRadius: "10px", padding: "12px 28px", fontWeight: 700, fontSize: "15px", display: "inline-flex", alignItems: "center", gap: "8px" }}
                className="hover:opacity-90 transition-opacity"
              >
                🚗 Ücretsiz İlan Ver
              </Link>
              <Link
                href="/galeriler"
                style={{ background: "#F8FAFC", color: "#0F172A", border: "1px solid #E2E8F0", borderRadius: "10px", padding: "12px 28px", fontWeight: 600, fontSize: "15px" }}
                className="hover:bg-slate-100 transition-colors"
              >
                🏢 Galeriler
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Arama + Listeler ── */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <Suspense fallback={null}>
          <SearchFilters />
        </Suspense>

        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 style={{ color: "#0F172A", fontWeight: 800, fontSize: "20px" }}>
              {hasFilters ? "Filtrelenmiş İlanlar" : "Son İlanlar"}
            </h2>
            <p style={{ color: "#94A3B8", fontSize: "13px", marginTop: "2px" }}>
              {cars.length} araç bulundu
            </p>
          </div>
        </div>

        {cars.length === 0 ? (
          <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px" }} className="text-center py-20">
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔍</div>
            <p style={{ color: "#64748B" }}>Aramanıza uygun ilan bulunamadı.</p>
            <Link href="/" style={{ color: "#DC2626", fontSize: "14px", marginTop: "8px", display: "inline-block" }}>
              Tüm ilanları gör →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
