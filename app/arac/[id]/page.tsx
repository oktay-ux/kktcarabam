import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import QRCodeComponent from "@/components/QRCodeComponent";
import VerifiedBadge from "@/components/VerifiedBadge";
import CommentForm from "@/components/CommentForm";
import LikeButton from "@/components/LikeButton";
import { headers } from "next/headers";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

async function getCar(id: string) {
  return prisma.car.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true, name: true, username: true,
          role: true, is_verified: true,
          phone: true, address: true, avatar: true,
        },
      },
      comments: {
        include: {
          user: {
            select: { id: true, name: true, username: true, role: true, is_verified: true },
          },
        },
        orderBy: { created_at: "asc" },
      },
      likes: true,
      _count: { select: { comments: true, likes: true } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const car = await getCar(id);
  if (!car) return { title: "İlan Bulunamadı" };
  return {
    title: `${car.brand} ${car.model} ${car.year} — KKTCarabam`,
    description: car.description || `${car.brand} ${car.model} ${car.year} satılık — KKTC`,
  };
}

const currencySymbol: Record<string, string> = { GBP: "£", TRY: "₺", EUR: "€" };

export default async function CarDetailPage({ params }: Props) {
  const { id } = await params;
  const car = await getCar(id);
  if (!car) notFound();

  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const carUrl = `${protocol}://${host}/arac/${car.id}`;
  const symbol = currencySymbol[car.currency] || "₺";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-white transition-colors">Ana Sayfa</Link>
        <span>/</span>
        <span className="text-white">{car.brand} {car.model}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Sol: Ana içerik ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Fotoğraflar */}
          <div className="bg-gray-900 rounded-2xl overflow-hidden border border-white/5">
            {car.images && car.images.length > 0 ? (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={car.images[0]} alt={`${car.brand} ${car.model}`} className="w-full h-80 object-cover" />
                {car.images.length > 1 && (
                  <div className="flex gap-2 p-3 overflow-x-auto">
                    {car.images.slice(1).map((img, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={img} alt="" className="w-20 h-14 object-cover rounded-lg flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity" />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-80 flex flex-col items-center justify-center gap-3 opacity-20">
                <span className="text-8xl">🚗</span>
                <span className="text-sm">Fotoğraf yok</span>
              </div>
            )}
          </div>

          {/* Başlık, Fiyat ve Beğeni */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-white/5">
            <div className="text-sm text-indigo-400 font-semibold uppercase tracking-widest mb-2">{car.brand}</div>
            <h1 className="text-3xl font-black text-white mb-1">{car.model}</h1>
            <div className="text-sm text-gray-500 mb-4">{car.year} Model · {car.mileage.toLocaleString("tr-TR")} km</div>

            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="text-4xl font-black text-indigo-400">
                {symbol}{car.price.toLocaleString("tr-TR")}
                <span className="text-lg text-gray-500 ml-2">{car.currency}</span>
              </div>
              {/* ❤️ Beğeni Butonu */}
              <LikeButton carId={car.id} initialCount={car._count.likes} />
            </div>
          </div>

          {/* Teknik Özellikler */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-white/5">
            <h2 className="font-bold text-white text-lg mb-4">Teknik Özellikler</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Marka",       value: car.brand,                          icon: "🏷️" },
                { label: "Model",       value: car.model,                          icon: "🚗" },
                { label: "Model Yılı", value: car.year,                            icon: "📅" },
                { label: "Kilometre",  value: `${car.mileage.toLocaleString("tr-TR")} km`, icon: "🛣️" },
                { label: "Yakıt",      value: car.fuel_type || "—",               icon: "⛽" },
                { label: "Vites",      value: car.transmission || "—",            icon: "⚙️" },
                { label: "Kasa",       value: car.body_type || "—",               icon: "🚙" },
                { label: "Renk",       value: car.color || "—",                   icon: "🎨" },
              ].map((spec) => (
                <div key={spec.label} className="bg-gray-800/60 rounded-xl p-3 hover:bg-gray-800 transition-colors">
                  <div className="text-xs text-gray-500 mb-1">{spec.icon} {spec.label}</div>
                  <div className="font-semibold text-white">{spec.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Açıklama */}
          {car.description && (
            <div className="bg-gray-900 rounded-2xl p-6 border border-white/5">
              <h2 className="font-bold text-white text-lg mb-3">Açıklama</h2>
              <p className="text-gray-300 leading-relaxed whitespace-pre-line">{car.description}</p>
            </div>
          )}

          {/* ── YORUMLAR Bölümü ── */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-white text-lg flex items-center gap-2">
                💬 Yorumlar
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold">
                  {car._count.comments}
                </span>
              </h2>
            </div>

            {/* Yorum Listesi */}
            {car.comments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">💬</div>
                <p className="text-sm">Henüz yorum yok. İlk yorumu siz yapın!</p>
              </div>
            ) : (
              <div className="space-y-4 mb-6">
                {car.comments.map((comment) => {
                  // İsmi content'ten parse et (format: **İsim:** içerik)
                  const match = comment.content.match(/^\*\*(.+?):\*\* ([\s\S]*)$/);
                  const displayName = match ? match[1] : comment.user.name;
                  const displayContent = match ? match[2] : comment.content;

                  return (
                    <div key={comment.id} className="flex gap-3 group">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {displayName[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 bg-gray-800/50 rounded-2xl rounded-tl-sm px-4 py-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-white text-sm">{displayName}</span>
                          {comment.user.is_verified && <VerifiedBadge size="sm" />}
                          <span className="text-xs text-gray-600 ml-auto">
                            {new Date(comment.created_at).toLocaleDateString("tr-TR", {
                              day: "numeric", month: "short", year: "numeric"
                            })}
                          </span>
                        </div>
                        <p className="text-gray-300 text-sm leading-relaxed">{displayContent}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Yorum Formu */}
            <div className="border-t border-white/5 pt-5">
              <p className="text-xs text-gray-500 mb-3 font-medium uppercase tracking-wider">Yorum Yap</p>
              <CommentForm carId={car.id} />
            </div>
          </div>

        </div>

        {/* ── Sağ: Sidebar ── */}
        <div className="space-y-4">

          {/* QR Kod */}
          <div className="bg-gray-900 rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold uppercase tracking-widest mb-4">
              <span>🖨️</span> Galerici: QR Kod
            </div>
            <QRCodeComponent url={carUrl} carTitle={`${car.brand}-${car.model}`} />
          </div>

          {/* Satıcı Bilgisi */}
          <div className="bg-gray-900 rounded-2xl p-5 border border-white/5">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-widest mb-4">Satıcı</div>

            <Link
              href={car.user.username ? `/galeri/${car.user.username}` : "#"}
              className="flex items-center gap-3 group mb-4"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-xl font-black flex-shrink-0 group-hover:scale-105 transition-transform">
                {car.user.name[0]}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {car.user.name}
                  </span>
                  {car.user.is_verified && <VerifiedBadge />}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {car.user.role === "galeri" ? "🏢 Yetkili Galeri" : "👤 Bireysel Satıcı"}
                </div>
              </div>
            </Link>

            {car.user.address && (
              <div className="flex items-start gap-2 text-sm text-gray-400 mb-3">
                <span className="text-base">📍</span>
                <span>{car.user.address}</span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {car.user.phone && (
                <a
                  href={`tel:${car.user.phone}`}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-600/80 hover:bg-green-600 text-white font-semibold text-sm transition-all hover:scale-[1.02]"
                >
                  📞 {car.user.phone}
                </a>
              )}
              {car.user.phone && (
                <a
                  href={`https://wa.me/90${car.user.phone.replace(/^0/, "").replace(/\D/g, "")}?text=${encodeURIComponent(`Merhaba, ${car.brand} ${car.model} ilanınız hakkında bilgi almak istiyorum.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700/80 hover:bg-emerald-700 text-white font-semibold text-sm transition-all hover:scale-[1.02]"
                >
                  💬 WhatsApp&apos;tan Yaz
                </a>
              )}
              {car.user.username && (
                <Link
                  href={`/galeri/${car.user.username}`}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/20 text-indigo-300 font-semibold text-sm transition-all"
                >
                  🏢 Galeri Profiline Git
                </Link>
              )}
            </div>
          </div>

          {/* İstatistikler */}
          <div className="bg-gray-900 rounded-2xl p-5 border border-white/5">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-widest mb-4">İlan İstatistikleri</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-800/50 rounded-xl p-3 text-center">
                <div className="text-2xl font-black text-rose-400">{car._count.likes}</div>
                <div className="text-xs text-gray-500 mt-1">Beğeni</div>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-3 text-center">
                <div className="text-2xl font-black text-indigo-400">{car._count.comments}</div>
                <div className="text-xs text-gray-500 mt-1">Yorum</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-gray-600 text-center">
              Eklenme: {new Date(car.created_at).toLocaleDateString("tr-TR")}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
