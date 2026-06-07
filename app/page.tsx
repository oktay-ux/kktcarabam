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
      ...(filters.minPrice || filters.maxPrice
        ? {
            price: {
              ...(filters.minPrice ? { gte: Number(filters.minPrice) } : {}),
              ...(filters.maxPrice ? { lte: Number(filters.maxPrice) } : {}),
            },
          }
        : {}),
      ...(filters.minYear || filters.maxYear
        ? {
            year: {
              ...(filters.minYear ? { gte: Number(filters.minYear) } : {}),
              ...(filters.maxYear ? { lte: Number(filters.maxYear) } : {}),
            },
          }
        : {}),
    },
    include: {
      user: {
        select: { id: true, name: true, username: true, role: true, is_verified: true },
      },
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

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const filters = await searchParams;
  const [cars, stats] = await Promise.all([getCars(filters), getStats()]);
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gray-950 border-b border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.15),transparent_70%)]" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-sm text-indigo-400 font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            Kıbrıs&apos;ın En Büyük Araç Platformu
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight mb-4">
            Hayalindeki Arabayı<br />
            <span className="text-indigo-400">KKTC&apos;de Bul</span>
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Satılık ve kiralık araçlar, doğrulanmış galerilerden. Güvenli, hızlı ve kolay.
          </p>

          {/* İstatistikler */}
          <div className="flex items-center justify-center gap-8 mb-10">
            <div>
              <div className="text-3xl font-black text-indigo-400">{stats.totalCars}+</div>
              <div className="text-sm text-gray-500">Aktif İlan</div>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div>
              <div className="text-3xl font-black text-indigo-400">{stats.totalGaleri}+</div>
              <div className="text-sm text-gray-500">Doğrulanmış Galeri</div>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div>
              <div className="text-3xl font-black text-indigo-400">KKTC</div>
              <div className="text-sm text-gray-500">Kuzey Kıbrıs</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              href="/ilan-ver"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg transition-all hover:scale-105 hover:shadow-xl hover:shadow-indigo-500/25"
            >
              🚗 İlan Ver — Ücretsiz
            </Link>
            <Link
              href="/galeriler"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-lg transition-all"
            >
              🏢 Galeriler
            </Link>
          </div>
        </div>
      </section>

      {/* ── Arama + Listeler ── */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        {/* Filtreler */}
        <Suspense fallback={null}>
          <SearchFilters />
        </Suspense>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-black text-white">
              {hasFilters ? "Filtrelenmiş" : "Son"}{" "}
              <span className="text-indigo-400">İlanlar</span>
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              {cars.length} araç listelendi
              {hasFilters && <span className="ml-2 text-indigo-400">· Filtre uygulandı</span>}
            </p>
          </div>
        </div>

        {cars.length === 0 ? (
          <div className="text-center py-24 bg-gray-900 rounded-2xl border border-white/5">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-400 text-lg">Aramanıza uygun ilan bulunamadı.</p>
            <Link href="/" className="mt-4 inline-block text-indigo-400 hover:text-indigo-300 text-sm">
              Tüm ilanları gör →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
