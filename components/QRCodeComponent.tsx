"use client";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

interface QRCodeComponentProps {
  url: string;
  carTitle: string;
}

export default function QRCodeComponent({ url, carTitle }: QRCodeComponentProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const svg = document.getElementById("car-qr-svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      ctx?.drawImage(img, 0, 0, 300, 300);
      const link = document.createElement("a");
      link.download = `kktcarabam-${carTitle.replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="bg-white p-3 rounded-xl shadow-lg">
        <QRCodeSVG
          id="car-qr-svg"
          value={url}
          size={160}
          level="M"
          includeMargin={false}
          imageSettings={{
            src: "/favicon.ico",
            height: 24,
            width: 24,
            excavate: true,
          }}
        />
      </div>
      <p className="text-xs text-gray-500 text-center max-w-[180px]">
        QR kodu okutarak ilana hızlıca erişin
      </p>
      <div className="flex gap-2 w-full">
        <button
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
        >
          ⬇️ İndir
        </button>
        <button
          onClick={handleCopy}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-xs font-semibold transition-colors"
        >
          {copied ? "✅ Kopyalandı" : "🔗 Link Kopyala"}
        </button>
      </div>
    </div>
  );
}
