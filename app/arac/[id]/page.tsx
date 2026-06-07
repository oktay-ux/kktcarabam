import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import QRCodeComponent from "@/components/QRCodeComponent";
import CommentForm from "@/components/CommentForm";
import LikeButton from "@/components/LikeButton";
import type { Metadata } from "next";

interface Props { params: Promise<{ id: string }> }

async function getCar(id: string) {
  return prisma.car.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, username: true, role: true, is_verified: true, phone: true, address: true, avatar: true } },
      comments: {
        include: { user: { select: { id: true, name: true, is_verified: true } } },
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
  return { title: `${car.brand} ${car.model} ${car.year} — KKTCarabam`, description: car.description || undefined };
}

const sym: Record<string, string> = { GBP: "£", TRY: "₺", EUR: "€" };
const badge = (color: string, label: string) => (
  <span style={{ background: color + "15", color: color, border: `1px solid ${color}30`, borderRadius: "6px", padding: "3px 10px", fontSize: "12px", fontWeight: 600 }}>{label}</span>
);

export default async function CarDetailPage({ params }: Props) {
  const { id } = await params;
  const car = await getCar(id);
  if (!car) notFound();

  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const proto = process.env.NODE_ENV === "production" ? "https" : "http";
  const carUrl = `${proto}://${host}/arac/${car.id}`;

  const price = sym[car.currency] + car.price.toLocaleString("tr-TR");

  const specs = [
    { label: "Marka",      value: car.brand },
    { label: "Model",      value: car.model },
    { label: "Yıl",        value: String(car.year) },
    { label: "Kilometre",  value: `${car.mileage.toLocaleString("tr-TR")} km` },
    { label: "Yakıt",      value: car.fuel_type || "—" },
    { label: "Vites",      value: car.transmission || "—" },
    { label: "Kasa",       value: car.body_type || "—" },
    { label: "Renk",       value: car.color || "—" },
  ];

  return (
    <div style={{ background: "#F8FAFC" }} className="min-h-screen">
      {/* Breadcrumb */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0" }}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2 text-sm" style={{ color: "#94A3B8" }}>
          <Link href="/" className="hover:text-red-600 transition-colors">Ana Sayfa</Link>
          <span>/</span>
          <span style={{ color: "#0F172A", fontWeight: 500 }}>{car.brand} {car.model}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Sol Ana İçerik ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Fotoğraflar */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", overflow: "hidden" }}>
              {car.images?.length > 0 ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={car.images[0]} alt={`${car.brand} ${car.model}`} className="w-full object-cover" style={{ height: "340px" }} />
                  {car.images.length > 1 && (
                    <div style={{ display: "flex", gap: "6px", padding: "8px", overflowX: "auto" }}>
                      {car.images.slice(1).map((img, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={i} src={img} alt="" className="rounded-lg flex-shrink-0 object-cover cursor-pointer hover:opacity-80" style={{ width: "80px", height: "56px" }} />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ height: "280px", background: "#F1F5F9", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <span style={{ fontSize: "64px", opacity: 0.15 }}>🚗</span>
                  <span style={{ color: "#CBD5E1", fontSize: "13px" }}>Fotoğraf yok</span>
                </div>
              )}
            </div>

            {/* Başlık ve Fiyat */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "20px" }}>
              <div style={{ color: "#94A3B8", fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>{car.brand}</div>
              <h1 style={{ color: "#0F172A", fontWeight: 800, fontSize: "26px", marginBottom: "4px" }}>{car.model}</h1>
              <div style={{ color: "#94A3B8", fontSize: "14px", marginBottom: "16px" }}>{car.year} · {car.mileage.toLocaleString("tr-TR")} km</div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
                <div style={{ color: "#DC2626", fontWeight: 900, fontSize: "32px" }}>
                  {price}
                  <span style={{ color: "#94A3B8", fontSize: "14px", fontWeight: 400, marginLeft: "6px" }}>{car.currency}</span>
                </div>
                <LikeButton carId={car.id} initialCount={car._count.likes} />
              </div>
            </div>

            {/* Teknik Özellikler */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "20px" }}>
              <h2 style={{ color: "#0F172A", fontWeight: 700, fontSize: "16px", marginBottom: "14px" }}>Teknik Özellikler</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {specs.map((s) => (
                  <div key={s.label} style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "8px", padding: "12px" }}>
                    <div style={{ color: "#94A3B8", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "4px" }}>{s.label}</div>
                    <div style={{ color: "#0F172A", fontWeight: 600, fontSize: "14px" }}>{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Açıklama */}
            {car.description && (
              <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "20px" }}>
                <h2 style={{ color: "#0F172A", fontWeight: 700, fontSize: "16px", marginBottom: "10px" }}>Açıklama</h2>
                <p style={{ color: "#475569", lineHeight: 1.7, fontSize: "14px" }}>{car.description}</p>
              </div>
            )}

            {/* Yorumlar */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "20px" }}>
              <h2 style={{ color: "#0F172A", fontWeight: 700, fontSize: "16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                Yorumlar
                <span style={{ background: "#F1F5F9", color: "#64748B", borderRadius: "20px", padding: "1px 10px", fontSize: "13px", fontWeight: 700 }}>
                  {car._count.comments}
                </span>
              </h2>

              {car.comments.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px 0", color: "#CBD5E1" }}>
                  <div style={{ fontSize: "32px", marginBottom: "8px" }}>💬</div>
                  <p style={{ fontSize: "14px" }}>Henüz yorum yapılmadı. İlk yorumu siz yapın!</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
                  {car.comments.map((c) => {
                    const match = c.content.match(/^\*\*(.+?):\*\* ([\s\S]*)$/);
                    const name    = match ? match[1] : c.user.name;
                    const content = match ? match[2] : c.content;
                    return (
                      <div key={c.id} style={{ display: "flex", gap: "10px" }}>
                        <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#EEF2FF", color: "#4F46E5", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "13px", flexShrink: 0 }}>
                          {name[0]?.toUpperCase()}
                        </div>
                        <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "10px", padding: "10px 14px", flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                            <span style={{ color: "#0F172A", fontWeight: 600, fontSize: "13px" }}>{name}</span>
                            <span style={{ color: "#CBD5E1", fontSize: "11px" }}>
                              {new Date(c.created_at).toLocaleDateString("tr-TR")}
                            </span>
                          </div>
                          <p style={{ color: "#475569", fontSize: "13px", lineHeight: 1.5 }}>{content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: "16px" }}>
                <CommentForm carId={car.id} />
              </div>
            </div>
          </div>

          {/* ── Sağ Sidebar ── */}
          <div className="space-y-4">

            {/* Satıcı */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "20px" }}>
              <div style={{ color: "#94A3B8", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "14px" }}>Satıcı</div>

              <Link href={car.user.username ? `/galeri/${car.user.username}` : "#"} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px", textDecoration: "none" }} className="group">
                <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#EEF2FF", color: "#4F46E5", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "16px", flexShrink: 0 }}>
                  {car.user.name[0]}
                </div>
                <div>
                  <div style={{ color: "#0F172A", fontWeight: 700, fontSize: "15px" }} className="group-hover:text-red-600 transition-colors">
                    {car.user.name}
                    {car.user.is_verified && (
                      <svg style={{ display: "inline", marginLeft: "4px", width: "15px", height: "15px", fill: "#2563EB", verticalAlign: "-2px" }} viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <div style={{ color: "#94A3B8", fontSize: "12px" }}>{car.user.role === "galeri" ? "Yetkili Galeri" : "Bireysel Satıcı"}</div>
                </div>
              </Link>

              {car.user.address && (
                <div style={{ color: "#64748B", fontSize: "13px", display: "flex", gap: "6px", marginBottom: "12px" }}>
                  <span>📍</span><span>{car.user.address}</span>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {car.user.phone && (
                  <a href={`tel:${car.user.phone}`} style={{ background: "#16A34A", color: "white", borderRadius: "8px", padding: "11px", textAlign: "center", fontWeight: 600, fontSize: "14px", textDecoration: "none" }} className="hover:opacity-90 transition-opacity">
                    📞 {car.user.phone}
                  </a>
                )}
                {car.user.phone && (
                  <a href={`https://wa.me/90${car.user.phone.replace(/^0/, "").replace(/\D/g, "")}?text=${encodeURIComponent(`Merhaba, ${car.brand} ${car.model} hakkında bilgi almak istiyorum.`)}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{ background: "#F0FDF4", color: "#16A34A", border: "1px solid #BBF7D0", borderRadius: "8px", padding: "11px", textAlign: "center", fontWeight: 600, fontSize: "14px", textDecoration: "none" }}
                    className="hover:bg-green-50 transition-colors">
                    💬 WhatsApp
                  </a>
                )}
                {car.user.username && (
                  <Link href={`/galeri/${car.user.username}`}
                    style={{ background: "#F8FAFC", color: "#0F172A", border: "1px solid #E2E8F0", borderRadius: "8px", padding: "11px", textAlign: "center", fontWeight: 600, fontSize: "14px" }}
                    className="hover:bg-slate-100 transition-colors">
                    🏢 Galeri Profili
                  </Link>
                )}
              </div>
            </div>

            {/* İstatistikler */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "20px" }}>
              <div style={{ color: "#94A3B8", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>İstatistikler</div>
              <div className="grid grid-cols-2 gap-3">
                <div style={{ background: "#FEF2F2", borderRadius: "8px", padding: "12px", textAlign: "center" }}>
                  <div style={{ color: "#DC2626", fontWeight: 800, fontSize: "22px" }}>{car._count.likes}</div>
                  <div style={{ color: "#F87171", fontSize: "12px" }}>Beğeni</div>
                </div>
                <div style={{ background: "#EEF2FF", borderRadius: "8px", padding: "12px", textAlign: "center" }}>
                  <div style={{ color: "#4F46E5", fontWeight: 800, fontSize: "22px" }}>{car._count.comments}</div>
                  <div style={{ color: "#818CF8", fontSize: "12px" }}>Yorum</div>
                </div>
              </div>
              <div style={{ color: "#CBD5E1", fontSize: "11px", textAlign: "center", marginTop: "10px" }}>
                Eklenme: {new Date(car.created_at).toLocaleDateString("tr-TR")}
              </div>
            </div>

            {/* QR */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "20px" }}>
              <div style={{ color: "#94A3B8", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>🖨️ QR Kod</div>
              <QRCodeComponent url={carUrl} carTitle={`${car.brand}-${car.model}`} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
