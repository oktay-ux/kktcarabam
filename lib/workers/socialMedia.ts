import { Worker, Job } from "bullmq";
import { SocialMediaJobData } from "@/lib/queue";

function mockShareToSocialMedia(data: SocialMediaJobData): void {
  const platforms = ["Instagram", "Facebook", "Twitter/X", "TikTok"];
  const platform = platforms[Math.floor(Math.random() * platforms.length)];
  const sym = data.currency === "GBP" ? "£" : data.currency === "EUR" ? "€" : "₺";

  console.log("━".repeat(60));
  console.log(`📣 [SocialMedia] ${platform}'da paylaşıldı: ${data.brand} ${data.model}`);
  console.log(`   Galeri : ${data.galeriName}`);
  console.log(`   Fiyat  : ${sym}${data.price.toLocaleString("tr-TR")} (${data.year})`);
  console.log(`   URL    : ${data.carUrl}`);
  console.log("━".repeat(60));
}

export function startSocialMediaWorker(): Worker | null {
  try {
    const url = process.env.REDIS_URL || "redis://localhost:6379";
    const parsed = new URL(url);
    const connection = {
      host: parsed.hostname || "localhost",
      port: Number(parsed.port) || 6379,
      password: parsed.password || undefined,
      maxRetriesPerRequest: null as null,
      lazyConnect: true,
    };

    const worker = new Worker<SocialMediaJobData>(
      "SocialMediaQueue",
      async (job: Job<SocialMediaJobData>) => {
        mockShareToSocialMedia(job.data);
        return { status: "shared", at: new Date().toISOString() };
      },
      { connection, concurrency: 2 }
    );

    worker.on("completed", (job) => {
      console.log(`[Worker] ✅ Job tamamlandı: ${job.id}`);
    });
    worker.on("failed", (job, err) => {
      console.error(`[Worker] ❌ Job başarısız: ${job?.id}`, err.message);
    });

    console.log("[Worker] 🚀 SocialMediaWorker başlatıldı.");
    return worker;
  } catch {
    console.warn("[Worker] Redis bulunamadı — worker başlatılamadı.");
    return null;
  }
}
