import { Car, User, Comment, Like, UserRole, Currency } from "@prisma/client";

// ─── Re-exports from Prisma ───────────────────────────────────────────────────
export type { Car, User, Comment, Like };
export { UserRole, Currency };

// ─── Extended Types ───────────────────────────────────────────────────────────

export type CarWithUser = Car & {
  user: Pick<User, "id" | "name" | "username" | "role" | "is_verified" | "avatar">;
  _count: { comments: number; likes: number };
};

export type CarWithDetails = Car & {
  user: Pick<User, "id" | "name" | "username" | "role" | "is_verified" | "avatar" | "phone" | "address">;
  comments: (Comment & {
    user: Pick<User, "id" | "name" | "username" | "role" | "is_verified" | "avatar">;
  })[];
  likes: Pick<Like, "id" | "user_id">[];
  _count: { comments: number; likes: number };
};

export type UserPublic = Pick<
  User,
  | "id"
  | "name"
  | "email"
  | "role"
  | "is_verified"
  | "username"
  | "phone"
  | "address"
  | "cover_image"
  | "avatar"
  | "created_at"
>;

export type GaleriProfile = UserPublic & {
  cars: Car[];
  _count: { cars: number };
};

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface CarFilters {
  brand?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  currency?: Currency;
  fuel_type?: string;
  transmission?: string;
  userId?: string;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
