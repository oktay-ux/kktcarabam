import Link from "next/link";
import { Car, User } from "@prisma/client";

type CarWithUser = Car & {
  user: Pick<User, "id" | "name" | "username" | "role" | "is_verified">;
  _count: { comments: number; likes: number };
};

const currencySymbol: Record<string, string> = { GBP: "£", TRY: "₺", EUR: "€" };

const fuelColors: Record<string, string> = {
  Benzin: "#F59E0B",
  Dizel: "#3B82F6",
  Hibrit: "#10B981",
  Elektrik: "#8B5CF6",
  LPG: "#F97316",
};

export default function CarCard({ car }: { car: CarWithUser }) {
  const symbol = currencySymbol[car.currency] || "₺";

  return (
    <Link href={`/arac/${car.id}`} className="group block">
      <div
        style={{
          background: "#FFFFFF",
          border: "1px solid #E2E8F0",
          borderRadius: "12px",
          overflow: "hidden",
          transition: "box-shadow 0.2s, transform 0.2s",
        }}
        className="hover:shadow-lg hover:-translate-y-0.5"
      >
        {/* Fotoğraf */}
        <div style={{ background: "#F1F5F9", height: "200px", position: "relative", overflow: "hidden" }}>
          {car.images && car.images.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={car.images[0]}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1">
              <span style={{ fontSize: "40px", opacity: 0.2 }}>🚗</span>
              <span style={{ color: "#CBD5E1", fontSize: "12px" }}>Fotoğraf yok</span>
            </div>
          )}

          {/* Fiyat etiketi */}
          <div style={{
            position: "absolute", bottom: "10px", left: "10px",
            background: "#DC2626", color: "white",
            padding: "4px 10px", borderRadius: "6px",
            fontSize: "14px", fontWeight: 700,
          }}>
            {symbol}{car.price.toLocaleString("tr-TR")}
          </div>

          {/* Yakıt tipi etiketi */}
          {car.fuel_type && (
            <div style={{
              position: "absolute", top: "10px", right: "10px",
              background: fuelColors[car.fuel_type] || "#64748B",
              color: "white",
              padding: "2px 8px", borderRadius: "20px",
              fontSize: "11px", fontWeight: 600,
            }}>
              {car.fuel_type}
            </div>
          )}
        </div>

        {/* İçerik */}
        <div style={{ padding: "14px 16px" }}>
          <div style={{ color: "#64748B", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "2px" }}>
            {car.brand}
          </div>
          <h3 style={{ color: "#0F172A", fontWeight: 700, fontSize: "16px", marginBottom: "8px" }}
            className="group-hover:text-red-600 transition-colors line-clamp-1">
            {car.model}
          </h3>

          {/* Özellikler */}
          <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
            <span style={{ color: "#64748B", fontSize: "13px" }}>📅 {car.year}</span>
            <span style={{ color: "#64748B", fontSize: "13px" }}>🛣 {car.mileage.toLocaleString("tr-TR")} km</span>
            {car.transmission && <span style={{ color: "#64748B", fontSize: "13px" }}>⚙️ {car.transmission}</span>}
          </div>

          {/* Satıcı */}
          <div style={{
            borderTop: "1px solid #F1F5F9",
            paddingTop: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{
                width: "24px", height: "24px", borderRadius: "50%",
                background: car.user.role === "galeri" ? "#DBEAFE" : "#F1F5F9",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "11px", fontWeight: 700,
                color: car.user.role === "galeri" ? "#2563EB" : "#64748B",
              }}>
                {car.user.name[0]}
              </div>
              <span style={{ fontSize: "12px", color: "#64748B" }}>{car.user.name}</span>
              {car.user.is_verified && (
                <svg style={{ width: "14px", height: "14px", color: "#2563EB", fill: "#2563EB" }} viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div style={{ display: "flex", gap: "8px", fontSize: "12px", color: "#94A3B8" }}>
              <span>💬 {car._count.comments}</span>
              <span>❤ {car._count.likes}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
