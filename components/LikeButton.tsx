"use client";

import { useState, useEffect, useTransition } from "react";
import { toggleLike } from "@/app/actions/car";

function getSessionKey(): string {
  if (typeof window === "undefined") return "ssr";
  let k = localStorage.getItem("kktcarabam_session");
  if (!k) { k = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("kktcarabam_session", k); }
  return k;
}

export default function LikeButton({ carId, initialCount }: { carId: string; initialCount: number }) {
  const [count, setCount]     = useState(initialCount);
  const [liked, setLiked]     = useState(false);
  const [animate, setAnimate] = useState(false);
  const [, startTransition]   = useTransition();

  useEffect(() => {
    setLiked(localStorage.getItem(`liked_${carId}`) === "1");
  }, [carId]);

  const handleLike = () => {
    const next = !liked;
    setLiked(next);
    setCount((c) => next ? c + 1 : c - 1);
    setAnimate(true); setTimeout(() => setAnimate(false), 300);
    if (next) localStorage.setItem(`liked_${carId}`, "1");
    else localStorage.removeItem(`liked_${carId}`);
    startTransition(async () => {
      try { await toggleLike(carId, getSessionKey()); }
      catch { setLiked(!next); setCount((c) => next ? c - 1 : c + 1); }
    });
  };

  return (
    <button
      onClick={handleLike}
      aria-label={liked ? "Beğeniyi geri al" : "Beğen"}
      style={{
        display: "flex", alignItems: "center", gap: "8px",
        padding: "10px 18px", borderRadius: "8px", cursor: "pointer",
        border: liked ? "1px solid #FECACA" : "1px solid #E2E8F0",
        background: liked ? "#FEF2F2" : "#F8FAFC",
        color: liked ? "#DC2626" : "#64748B",
        fontWeight: 600, fontSize: "14px", transition: "all 0.15s",
      }}
    >
      <span style={{ fontSize: "18px", transform: animate ? "scale(1.4)" : "scale(1)", transition: "transform 0.2s" }}>
        {liked ? "❤️" : "🤍"}
      </span>
      {count > 0 && <span>{count}</span>}
      <span>{liked ? "Beğenildi" : "Beğen"}</span>
    </button>
  );
}
