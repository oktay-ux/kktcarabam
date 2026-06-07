import Link from "next/link";
import { Car, User } from "@prisma/client";
import VerifiedBadge from "./VerifiedBadge";

type CarWithUser = Car & {
  user: Pick<User, "id" | "name" | "username" | "role" | "is_verified">;
  _count: { comments: number; likes: number };
};

const currencySymbol: Record<string, string> = {
  GBP: "£",
  TRY: "₺",
  EUR: "€",
};

const fuelEmoji: Record<string, string> = {
  Benzin: "⛽",
  Dizel: "🛢️",
  Hibrit: "⚡",
  Elektrik: "🔋",
};

export default function CarCard({ car }: { car: CarWithUser }) {
  const symbol = currencySymbol[car.currency] || "₺";
  const formattedPrice = `${symbol}${car.price.toLocaleString("tr-TR")}`;

  return (
    <Link href={`/arac/${car.id}`} className="group block">
      <div className="relative bg-gray-900 rounded-2xl overflow-hidden border border-white/5 hover:border-indigo-500/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/10">
        {/* Photo */}
        <div className="relative h-52 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
          {car.images && car.images.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={car.images[0]}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl opacity-20 group-hover:opacity-30 transition-opacity">
              🚗
            </div>
          )}
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />

          {/* Price badge */}
          <div className="absolute bottom-3 left-3">
            <span className="bg-indigo-600/90 backdrop-blur-sm text-white text-sm font-bold px-3 py-1 rounded-full">
              {formattedPrice}
            </span>
          </div>

          {/* Photo count */}
          {car.images && car.images.length > 1 && (
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
              📷 {car.images.length}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4">
          <div className="text-xs text-indigo-400 font-semibold uppercase tracking-widest mb-1">
            {car.brand}
          </div>
          <h3 className="font-bold text-white text-lg leading-tight mb-2 group-hover:text-indigo-200 transition-colors">
            {car.model}
          </h3>

          {/* Specs row */}
          <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
            <span className="flex items-center gap-1">
              📅 {car.year}
            </span>
            <span className="flex items-center gap-1">
              🛣️ {car.mileage.toLocaleString("tr-TR")} km
            </span>
            {car.fuel_type && (
              <span className="flex items-center gap-1">
                {fuelEmoji[car.fuel_type] || "⛽"} {car.fuel_type}
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-white/5 pt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-indigo-900 flex items-center justify-center text-xs">
                {car.user.name[0]}
              </div>
              <span className="text-xs text-gray-400">{car.user.name}</span>
              {car.user.is_verified && <VerifiedBadge size="sm" />}
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span>💬 {car._count.comments}</span>
              <span>❤️ {car._count.likes}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
