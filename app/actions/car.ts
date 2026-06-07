"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ─── Yorum Ekle ───────────────────────────────────────────────────────────────
export async function addComment(formData: FormData) {
  const car_id  = formData.get("car_id")  as string;
  const content = formData.get("content") as string;
  const name    = formData.get("name")    as string | null;

  if (!car_id || !content?.trim()) {
    return { error: "Yorum içeriği boş olamaz." };
  }

  // Geçici: oturum sistemi olmadığından anonim yorumlar için
  // auto-create/find a "guest" user OR use a session user if exists
  let guestUser = await prisma.user.findUnique({
    where: { email: "misafir@kktcarabam.com" },
  });

  if (!guestUser) {
    guestUser = await prisma.user.create({
      data: {
        name: "Misafir Kullanıcı",
        email: "misafir@kktcarabam.com",
        password: "no-password",
        role: "bireysel",
      },
    });
  }

  // Eğer yorum yapan isim girdiyse adını güncelle (geçici çözüm)
  const authorName = name?.trim() || "Misafir";
  if (authorName !== guestUser.name) {
    // Her yorum için ayrı "anonim" user oluşturmak yerine display_name kullanıyoruz
    // Şimdilik content'e isim ekleyelim
  }

  await prisma.comment.create({
    data: {
      car_id,
      user_id: guestUser.id,
      content: `**${authorName}:** ${content.trim()}`,
    },
  });

  revalidatePath(`/arac/${car_id}`);
  return { success: true };
}

// ─── Beğeni Toggle ───────────────────────────────────────────────────────────
export async function toggleLike(carId: string, sessionKey: string) {
  // sessionKey: tarayıcı tabanlı basit kimlik (gerçek auth olmadan)
  const fakeEmail = `like-${sessionKey}@kktcarabam.com`;

  let likeUser = await prisma.user.findUnique({ where: { email: fakeEmail } });
  if (!likeUser) {
    likeUser = await prisma.user.create({
      data: {
        name: "Beğeni Kullanıcı",
        email: fakeEmail,
        password: "no-password",
        role: "bireysel",
      },
    });
  }

  const existing = await prisma.like.findUnique({
    where: { car_id_user_id: { car_id: carId, user_id: likeUser.id } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
    revalidatePath(`/arac/${carId}`);
    return { liked: false };
  } else {
    await prisma.like.create({ data: { car_id: carId, user_id: likeUser.id } });
    revalidatePath(`/arac/${carId}`);
    return { liked: true };
  }
}

// ─── Araç İlanları (filtreli) ─────────────────────────────────────────────────
export async function getCars(filters?: {
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
}) {
  return prisma.car.findMany({
    where: {
      is_active: true,
      ...(filters?.brand && { brand: { contains: filters.brand, mode: "insensitive" } }),
      ...(filters?.minPrice && { price: { gte: filters.minPrice } }),
      ...(filters?.maxPrice && { price: { lte: filters.maxPrice } }),
      ...(filters?.minYear && { year: { gte: filters.minYear } }),
      ...(filters?.maxYear && { year: { lte: filters.maxYear } }),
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
