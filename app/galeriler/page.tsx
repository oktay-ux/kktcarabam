import { prisma } from "@/lib/prisma";
import Link from "next/link";
import VerifiedBadge from "@/components/VerifiedBadge";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Galeriler — KKTCarabam",
  description: "KKTCarabam doğrulanmış araç galerileri listesi. Tüm yetkili satıcılar burada.",
};

async function getGaleriler() {
  return prisma.user.findMany({
    where: { role: "galeri" },
    include: {
      _count: {
        select: { cars: { where: { is_active: true } } },
      },
    },
    orderBy: [{ is_verified: "desc" }, { created_at: "asc" }],
  });
}

export default async function GalerilerPage() {
  const galeriler = await getGaleriler();
  const verified = galeriler.filter((g) => g.is_verified);
  const others   = galeriler.filter((g) => !g.is_verified);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Başlık */}
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-sm text-blue-400 font-medium mb-4">
          🏢 Galeri Dizini
        </div>
        <h1 className="text-4xl font-black text-white mb-2">
          Yetkili <span className="text-indigo-400">Galeriler</span>
        </h1>
        <p className="text-gray-400">
          {galeriler.length} galeri · {verified.length} doğrulanmış
        </p>
      </div>

      {/* Doğrulanmış Galeriler */}
      {verified.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-5">
            <span className="text-sm font-bold text-blue-400 uppercase tracking-widest">✓ Doğrulanmış Galeriler</span>
            <div className="flex-1 h-px bg-blue-500/20" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {verified.map((g) => (
              <GaleriCard key={g.id} galeri={g} />
            ))}
          </div>
        </div>
      )}

      {/* Diğer Galeriler */}
      {others.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-5">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Diğer Galeriler</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {others.map((g) => (
              <GaleriCard key={g.id} galeri={g} />
            ))}
          </div>
        </div>
      )}

      {galeriler.length === 0 && (
        <div className="text-center py-24 bg-gray-900 rounded-2xl border border-white/5">
          <div className="text-5xl mb-3">🏢</div>
          <p className="text-gray-400">Henüz kayıtlı galeri bulunmuyor.</p>
        </div>
      )}
    </div>
  );
}

function GaleriCard({ galeri }: { galeri: { id: string; name: string; username: string | null; is_verified: boolean; phone: string | null; address: string | null; avatar: string | null; _count: { cars: number } } }) {
  return (
    <Link
      href={galeri.username ? `/galeri/${galeri.username}` : "#"}
      className="group block bg-gray-900 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/10 overflow-hidden"
    >
      {/* Top bar */}
      <div className="h-16 bg-gradient-to-r from-indigo-900/50 to-purple-900/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,rgba(99,102,241,0.3),transparent_60%)]" />
      </div>

      <div className="p-5 -mt-8 relative">
        {/* Avatar */}
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-2xl font-black text-white mb-3 border-2 border-gray-900 shadow-lg">
          {galeri.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={galeri.avatar} alt={galeri.name} className="w-full h-full object-cover rounded-xl" />
          ) : (
            galeri.name[0]?.toUpperCase()
          )}
        </div>

        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="font-bold text-white group-hover:text-indigo-300 transition-colors">
                {galeri.name}
              </span>
              {galeri.is_verified && <VerifiedBadge />}
            </div>
            {galeri.address && (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                📍 {galeri.address}
              </span>
            )}
          </div>
          <span className="flex-shrink-0 text-xs font-bold bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-full">
            {galeri._count.cars} araç
          </span>
        </div>

        {galeri.phone && (
          <div className="text-xs text-gray-500 flex items-center gap-1.5">
            📞 {galeri.phone}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-gray-600">
            {galeri.is_verified ? "✓ Doğrulanmış" : "Galeri"}
          </span>
          <span className="text-xs text-indigo-400 group-hover:translate-x-1 transition-transform">
            Profili Gör →
          </span>
        </div>
      </div>
    </Link>
  );
}
