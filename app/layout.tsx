import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KKTCarabam — Kıbrıs Araç İlan Platformu",
  description: "Kıbrıs'ın en büyük araç ilan platformu. Satılık ve kiralık araçlar, güvenilir galerilerden.",
  keywords: "kktc araba, kıbrıs araç, satılık araba kktc, kktcarabam",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className={`${inter.className} antialiased`} style={{ background: "#F8FAFC", color: "#0F172A" }}>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <footer style={{ background: "#0F172A", color: "#94A3B8" }} className="mt-16">
          <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div style={{ background: "#DC2626" }} className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black">K</div>
                <span className="font-bold text-white">KKTCarabam</span>
                <span className="text-xs text-slate-500 ml-2">Kuzey Kıbrıs Araç Platformu</span>
              </div>
              <p className="text-sm text-slate-500">© 2025 KKTCarabam — Tüm hakları saklıdır.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
