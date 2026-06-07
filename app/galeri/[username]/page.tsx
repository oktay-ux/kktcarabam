import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import CarCard from "@/components/CarCard";
import VerifiedBadge from "@/components/VerifiedBadge";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ username: string }>;
}

async function getGaleri(username: string) {
  return prisma.user.findUnique({
    where: { username },
    include: {
      cars: {
        where: { is_active: true },
        include: {
          user: {
            select: { id: true, name: true, username: true, role: true, is_verified: true },
          },
          _count: { select: { comments: true, likes: true } },
        },
        orderBy: { created_at: "desc" },
      },
      _count: { select: { cars: true } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const galeri = await getGaleri(username);
  if (!galeri) return { title: "Galeri Bulunamadı" };
  return {
    title: `${galeri.name} — KKTCarabam Galeri`,
    description: `${galeri.name} galerisi KKTC araç ilanları. ${galeri._count.cars} araç listelendi.`,
  };
}

export default async function GaleriPage({ params }: Props) {
  const { username } = await params;
  const galeri = await getGaleri(username);

  if (!galeri || galeri.role === "bireysel") notFound();

  const isVerified = galeri.is_verified;

  return (
    <div>
      {/* ── Kapak Fotoğrafı + Hero ── */}
      <div className="relative">
        {/* Cover */}
        <div className="h-56 md:h-72 w-full overflow-hidden">
          {galeri.cover_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={galeri.cover_image} alt="Kapak" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-900/60 via-gray-900 to-purple-900/60 relative">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.2),transparent_70%)]" />
              <div className="absolute inset-0 flex items-center justify-center opacity-5">
                <span className="text-[200px]">🏢</span>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />
        </div>

        {/* Galeri Bilgisi (cover üstüne bindirme) */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="relative -mt-16 flex items-end gap-5 pb-6">
            {/* Avatar */}
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-4xl font-black text-white flex-shrink-0 border-4 border-gray-950 shadow-xl">
              {galeri.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={galeri.avatar} alt={galeri.name} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                galeri.name[0]?.toUpperCase()
              )}
            </div>

            {/* İsim ve rozetler */}
            <div className="flex-1 pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-black text-white">{galeri.name}</h1>
                {isVerified && <VerifiedBadge size="lg" />}
                {isVerified && (
                  <span className="text-xs bg-blue-500/15 border border-blue-500/25 text-blue-400 px-2.5 py-0.5 rounded-full font-semibold">
                    ✓ Doğrulanmış Galeri
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                {galeri.address && (
                  <span className="text-sm text-gray-400 flex items-center gap-1.5">
                    📍 {galeri.address}
                  </span>
                )}
                <span className="text-sm text-indigo-400 font-semibold">
                  🚗 {galeri._count.cars} Araç İlanı
                </span>
              </div>
            </div>

            {/* İletişim butonları */}
            <div className="hidden md:flex gap-2 pb-2">
              {galeri.phone && (
                <a
                  href={`tel:${galeri.phone}`}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600/80 hover:bg-green-600 text-white font-semibold text-sm transition-all hover:scale-105"
                >
                  📞 Ara
                </a>
              )}
              {galeri.phone && (
                <a
                  href={`https://wa.me/90${galeri.phone.replace(/^0/, "").replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-700 text-white font-semibold text-sm transition-all hover:scale-105"
                >
                  💬 WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── İçerik ── */}
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Mobil iletişim */}
        {galeri.phone && (
          <div className="flex gap-2 mb-6 md:hidden">
            <a href={`tel:${galeri.phone}`} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600/80 text-white font-semibold text-sm">
              📞 {galeri.phone}
            </a>
            <a
              href={`https://wa.me/90${galeri.phone.replace(/^0/, "").replace(/\D/g, "")}`}
              target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-700/80 text-white font-semibold text-sm"
            >
              💬 WhatsApp
            </a>
          </div>
        )}

        {/* Araçlar */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-white">
            Tüm <span className="text-indigo-400">İlanlar</span>
          </h2>
          <span className="text-sm text-gray-500">{galeri.cars.length} araç</span>
        </div>

        {galeri.cars.length === 0 ? (
          <div className="text-center py-24 bg-gray-900 rounded-2xl border border-white/5">
            <div className="text-5xl mb-3">🚗</div>
            <p className="text-gray-400">Bu galeriye ait aktif ilan bulunmuyor.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {galeri.cars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
