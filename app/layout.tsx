import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KKTCarabam — Kıbrıs Araç İlan Platformu",
  description:
    "Kıbrıs'ın en büyük araç ilan platformu. Satılık ve kiralık araçlar, güvenilir galerilerden.",
  keywords: "kktc araba, kıbrıs araç, satılık araba kktc, kktcarabam",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className={`${inter.className} bg-gray-950 text-white antialiased`}>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <footer className="border-t border-white/10 bg-gray-900 py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 text-center text-gray-400 text-sm">
            <p>© 2025 KKTCarabam — Kıbrıs Araç İlan Platformu</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
