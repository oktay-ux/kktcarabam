import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { queueSocialMediaPost } from "@/lib/queue";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { brand, model, year, mileage, price, currency, description,
            fuel_type, transmission, body_type, color, images,
            galeri_email } = body;

    // Zorunlu alanlar
    if (!brand || !model || !year || !price) {
      return NextResponse.json({ error: "Eksik alan: brand, model, year, price zorunlu." }, { status: 400 });
    }

    // Kullanıcıyı e-posta ile bul (basit auth simülasyonu)
    const email = galeri_email || "okbim@galeri.com";
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });
    }

    // Araç oluştur
    const car = await prisma.car.create({
      data: {
        user_id: user.id,
        brand, model,
        year: Number(year),
        mileage: Number(mileage) || 0,
        price: Number(price),
        currency: (currency as "GBP" | "TRY" | "EUR") || "TRY",
        description: description || null,
        fuel_type: fuel_type || null,
        transmission: transmission || null,
        body_type: body_type || null,
        color: color || null,
        images: images || [],
      },
    });

    // FAZ 5: Galeri kullanıcısı ise kuyruğa ekle
    if (user.role === "galeri") {
      await queueSocialMediaPost({
        carId:      car.id,
        brand:      car.brand,
        model:      car.model,
        year:       car.year,
        price:      car.price,
        currency:   car.currency,
        galeriName: user.name,
        carUrl:     `${process.env.NEXT_PUBLIC_APP_URL}/arac/${car.id}`,
      });
    }

    return NextResponse.json({ success: true, car });
  } catch (err) {
    console.error("[API] İlan oluşturma hatası:", err);
    return NextResponse.json({ error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function GET() {
  try {
    const cars = await prisma.car.findMany({
      where: { is_active: true },
      include: {
        user: { select: { id: true, name: true, username: true, role: true, is_verified: true } },
        _count: { select: { comments: true, likes: true } },
      },
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json({ cars });
  } catch (err) {
    return NextResponse.json({ error: "Sunucu hatası." }, { status: 500 });
  }
}
