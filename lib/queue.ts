import { Queue } from "bullmq";

// ─── Redis bağlantı ayarları ─────────────────────────────────────────────────
function getConnectionConfig() {
  const url = process.env.REDIS_URL || "redis://localhost:6379";
  // URL'den host/port parse et
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname || "localhost",
      port: Number(parsed.port) || 6379,
      password: parsed.password || undefined,
      tls: parsed.protocol === "rediss:" ? {} : undefined,
      maxRetriesPerRequest: null as null,
      lazyConnect: true,
    };
  } catch {
    return { host: "localhost", port: 6379, maxRetriesPerRequest: null as null, lazyConnect: true };
  }
}

// ─── SocialMediaQueue ─────────────────────────────────────────────────────────

export interface SocialMediaJobData {
  carId:      string;
  brand:      string;
  model:      string;
  year:       number;
  price:      number;
  currency:   string;
  galeriName: string;
  carUrl:     string;
}

let socialMediaQueue: Queue | null = null;

export function getSocialMediaQueue(): Queue | null {
  if (typeof window !== "undefined") return null; // yalnızca server-side
  try {
    if (!socialMediaQueue) {
      socialMediaQueue = new Queue("SocialMediaQueue", {
        connection: getConnectionConfig(),
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: "exponential", delay: 5000 },
          removeOnComplete: 50,
          removeOnFail: 20,
        },
      });
    }
    return socialMediaQueue;
  } catch {
    return null;
  }
}

/** Yeni galeri ilanını kuyruğa ekle */
export async function queueSocialMediaPost(data: SocialMediaJobData): Promise<void> {
  const queue = getSocialMediaQueue();
  if (!queue) {
    // Redis yoksa sadece log yaz
    console.log(`[Queue] Simülasyon: ${data.brand} ${data.model} sosyal medyada paylaşıldı.`);
    return;
  }
  try {
    await queue.add("shareCarListing", data, { delay: 2000 });
    console.log(`[Queue] İlan kuyruğa eklendi: ${data.brand} ${data.model}`);
  } catch {
    console.log(`[Queue] Simülasyon: ${data.brand} ${data.model} paylaşımı kuyruğa alınamadı.`);
  }
}
