import { PrismaClient, UserRole, Currency } from "@prisma/client";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed başlatılıyor...");

  // Galeri kullanıcısı
  const hashedPassword = await bcrypt.hash("password123", 10);

  const galeri1 = await prisma.user.upsert({
    where: { email: "okbim@galeri.com" },
    update: {},
    create: {
      name: "OkBim Galeri",
      email: "okbim@galeri.com",
      password: hashedPassword,
      role: UserRole.galeri,
      is_verified: true,
      username: "okbim-galeri",
      phone: "05338719339",
      address: "Gazimağusa, KKTC",
    },
  });

  const galeri2 = await prisma.user.upsert({
    where: { email: "ataoglu@rentacar.com" },
    update: {},
    create: {
      name: "Ataoglu Rent a Car",
      email: "ataoglu@rentacar.com",
      password: hashedPassword,
      role: UserRole.galeri,
      is_verified: true,
      username: "ataoglu-rentacar",
      phone: "05488830000",
      address: "Gazimağusa, KKTC",
    },
  });

  const bireysel = await prisma.user.upsert({
    where: { email: "user@kktcarabam.com" },
    update: {},
    create: {
      name: "Test Kullanıcı",
      email: "user@kktcarabam.com",
      password: hashedPassword,
      role: UserRole.bireysel,
      username: "test-kullanici",
    },
  });

  // Araçlar
  const cars = [
    {
      user_id: galeri1.id,
      brand: "BMW",
      model: "3 Series 320i",
      year: 2021,
      mileage: 45000,
      price: 28500,
      currency: Currency.GBP,
      description: "Orijinal, hasarsız, tam bakımlı BMW 320i. Fabrika çıkışı navigasyon, deri koltuk, sunroof. Galeriden garantili.",
      images: [],
      fuel_type: "Benzin",
      transmission: "Otomatik",
      body_type: "Sedan",
      color: "Siyah",
    },
    {
      user_id: galeri1.id,
      brand: "Mercedes-Benz",
      model: "C220d AMG Line",
      year: 2022,
      mileage: 28000,
      price: 34000,
      currency: Currency.GBP,
      description: "AMG Line paket, dizel, düşük yakıt tüketimi. Panoramik cam tavan, 360 kamera, park sensörü.",
      images: [],
      fuel_type: "Dizel",
      transmission: "Otomatik",
      body_type: "Sedan",
      color: "Gümüş",
    },
    {
      user_id: galeri1.id,
      brand: "Toyota",
      model: "Corolla 1.6 Hybrid",
      year: 2023,
      mileage: 12000,
      price: 420000,
      currency: Currency.TRY,
      description: "Hibrit motor, çok düşük yakıt tüketimi. Sıfır km gibi, ilk elden.",
      images: [],
      fuel_type: "Hibrit",
      transmission: "CVT",
      body_type: "Sedan",
      color: "Beyaz",
    },
    {
      user_id: galeri2.id,
      brand: "Honda",
      model: "Civic 1.5 Turbo",
      year: 2020,
      mileage: 67000,
      price: 18500,
      currency: Currency.GBP,
      description: "Honda Civic turbo, sport paket. Full ekran multimedya, apple carplay, geri görüş kamerası.",
      images: [],
      fuel_type: "Benzin",
      transmission: "Manuel",
      body_type: "Sedan",
      color: "Mavi",
    },
    {
      user_id: galeri2.id,
      brand: "Volkswagen",
      model: "Golf 8 R-Line",
      year: 2022,
      mileage: 35000,
      price: 27000,
      currency: Currency.GBP,
      description: "Golf 8 R-Line paket, 150 HP turbo benzin. Dijital gösterge paneli, IQ.Light LED farlar.",
      images: [],
      fuel_type: "Benzin",
      transmission: "Otomatik",
      body_type: "Hatchback",
      color: "Gri",
    },
    {
      user_id: galeri1.id,
      brand: "Ford",
      model: "Focus ST-Line",
      year: 2021,
      mileage: 52000,
      price: 16500,
      currency: Currency.GBP,
      description: "Ford Focus ST-Line, spor iç donanım, B&O ses sistemi, şerit takip asistanı.",
      images: [],
      fuel_type: "Benzin",
      transmission: "Manuel",
      body_type: "Hatchback",
      color: "Kırmızı",
    },
  ];

  for (const car of cars) {
    await prisma.car.create({ data: car });
  }

  console.log(`✅ ${cars.length} araç eklendi`);

  // Yorumlar (örnek)
  const allCars = await prisma.car.findMany({ take: 2 });
  if (allCars.length > 0) {
    await prisma.comment.createMany({
      data: [
        { car_id: allCars[0].id, user_id: bireysel.id, content: "Fiyat pazarlıklı mı?" },
        { car_id: allCars[0].id, user_id: galeri1.id, content: "Evet, küçük bir indirim yapabiliriz. Lütfen arayın." },
      ],
    });
  }

  console.log("🎉 Seed tamamlandı!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
