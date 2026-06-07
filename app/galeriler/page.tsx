import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Galeriler — KKTCarabam",
  description: "KKTCarabam yetkili araç galerileri. Tüm doğrulanmış satıcılar.",
};

async function getGaleriler() {
  return prisma.user.findMany({
    where: { role: "galeri" },
    include: { _count: { select: { cars: { where: { is_active: true } } } } },
    orderBy: [{ is_verified: "desc" }, { created_at: "asc" }],
  });
}

export default async function GalerilerPage() {
  const galeriler = await getGaleriler();
  const verified = galeriler.filter((g) => g.is_verified);
  const others   = galeriler.filter((g) => !g.is_verified);

  return (
    <div style={{ background: "#F8FAFC", minHeight: "100vh" }}>
      {/* Başlık */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0" }}>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 style={{ color: "#0F172A", fontWeight: 800, fontSize: "28px", marginBottom: "4px" }}>Galeriler</h1>
          <p style={{ color: "#64748B", fontSize: "14px" }}>{galeriler.length} galeri · {verified.length} doğrulanmış</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {verified.length > 0 && (
          <div style={{ marginBottom: "32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <span style={{ color: "#2563EB", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>✓ Doğrulanmış Galeriler</span>
              <div style={{ flex: 1, height: "1px", background: "#DBEAFE" }} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {verified.map((g) => <GaleriCard key={g.id} galeri={g} />)}
            </div>
          </div>
        )}

        {others.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <span style={{ color: "#94A3B8", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>Diğer Galeriler</span>
              <div style={{ flex: 1, height: "1px", background: "#E2E8F0" }} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {others.map((g) => <GaleriCard key={g.id} galeri={g} />)}
            </div>
          </div>
        )}

        {galeriler.length === 0 && (
          <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", textAlign: "center", padding: "80px 20px" }}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🏢</div>
            <p style={{ color: "#94A3B8" }}>Henüz kayıtlı galeri bulunmuyor.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function GaleriCard({ galeri }: {
  galeri: {
    id: string; name: string; username: string | null; is_verified: boolean;
    phone: string | null; address: string | null; avatar: string | null;
    _count: { cars: number };
  }
}) {
  return (
    <Link
      href={galeri.username ? `/galeri/${galeri.username}` : "#"}
      className="group block"
      style={{ textDecoration: "none" }}
    >
      <div style={{
        background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px",
        overflow: "hidden", transition: "box-shadow 0.2s, transform 0.2s",
      }} className="hover:shadow-md hover:-translate-y-0.5">
        {/* Üst bant */}
        <div style={{ height: "6px", background: galeri.is_verified ? "#DC2626" : "#E2E8F0" }} />

        <div style={{ padding: "18px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "44px", height: "44px", borderRadius: "10px",
                background: "#F1F5F9", color: "#0F172A",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: "18px",
              }}>
                {galeri.name[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ color: "#0F172A", fontWeight: 700, fontSize: "15px" }} className="group-hover:text-red-600 transition-colors">
                    {galeri.name}
                  </span>
                  {galeri.is_verified && (
                    <svg style={{ width: "15px", height: "15px", fill: "#2563EB", flexShrink: 0 }} viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                {galeri.address && <div style={{ color: "#94A3B8", fontSize: "12px" }}>📍 {galeri.address}</div>}
              </div>
            </div>
            <span style={{ background: "#FEF2F2", color: "#DC2626", borderRadius: "6px", padding: "3px 10px", fontSize: "12px", fontWeight: 700, flexShrink: 0 }}>
              {galeri._count.cars} araç
            </span>
          </div>

          {galeri.phone && <div style={{ color: "#64748B", fontSize: "13px", marginBottom: "12px" }}>📞 {galeri.phone}</div>}

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <span style={{ color: "#DC2626", fontSize: "13px", fontWeight: 600 }} className="group-hover:underline">
              Profili Gör →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
