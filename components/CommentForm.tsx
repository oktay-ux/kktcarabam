"use client";

import { useState, useTransition } from "react";
import { addComment } from "@/app/actions/car";

export default function CommentForm({ carId }: { carId: string }) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [name, setName]       = useState("");
  const [content, setContent] = useState("");

  const inputStyle = {
    width: "100%", padding: "10px 12px",
    border: "1px solid #E2E8F0", borderRadius: "8px",
    background: "#FFFFFF", color: "#0F172A",
    fontSize: "13px", outline: "none",
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null); setSuccess(false);
    const fd = new FormData();
    fd.append("car_id", carId);
    fd.append("content", content);
    fd.append("name", name || "Misafir");
    startTransition(async () => {
      const r = await addComment(fd);
      if (r?.error) { setError(r.error); }
      else { setSuccess(true); setContent(""); setTimeout(() => setSuccess(false), 3000); }
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <input
        type="text" placeholder="Adınız (isteğe bağlı)" value={name}
        onChange={(e) => setName(e.target.value)} maxLength={50} style={inputStyle}
      />
      <div>
        <textarea
          placeholder="Yorumunuzu yazın..." value={content} required
          onChange={(e) => setContent(e.target.value)} rows={3} maxLength={500}
          style={{ ...inputStyle, resize: "none" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
          <span style={{ color: "#CBD5E1", fontSize: "11px" }}>{content.length}/500</span>
          <button
            type="submit" disabled={isPending || !content.trim()}
            style={{
              background: isPending || !content.trim() ? "#E2E8F0" : "#DC2626",
              color: isPending || !content.trim() ? "#94A3B8" : "white",
              border: "none", borderRadius: "8px", padding: "8px 18px",
              fontWeight: 600, fontSize: "13px", cursor: isPending || !content.trim() ? "not-allowed" : "pointer",
            }}
          >
            {isPending ? "Gönderiliyor..." : "Yorum Yap"}
          </button>
        </div>
      </div>
      {success && <div style={{ background: "#F0FDF4", color: "#16A34A", border: "1px solid #BBF7D0", borderRadius: "8px", padding: "10px 14px", fontSize: "13px" }}>✅ Yorumunuz eklendi!</div>}
      {error   && <div style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA", borderRadius: "8px", padding: "10px 14px", fontSize: "13px" }}>❌ {error}</div>}
    </form>
  );
}
