"use client";

import { useState, useEffect, useTransition } from "react";
import { toggleLike } from "@/app/actions/car";

interface LikeButtonProps {
  carId: string;
  initialCount: number;
}

function getSessionKey(): string {
  if (typeof window === "undefined") return "ssr";
  let key = localStorage.getItem("kktcarabam_session");
  if (!key) {
    key = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("kktcarabam_session", key);
  }
  return key;
}

export default function LikeButton({ carId, initialCount }: LikeButtonProps) {
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    // LocalStorage'dan beğeni durumunu al
    const key = `liked_${carId}`;
    setLiked(localStorage.getItem(key) === "1");
  }, [carId]);

  const handleLike = () => {
    const sessionKey = getSessionKey();
    const newLiked = !liked;

    // Optimistic UI
    setLiked(newLiked);
    setCount((c) => (newLiked ? c + 1 : c - 1));
    setAnimate(true);
    setTimeout(() => setAnimate(false), 400);

    // LocalStorage'ı güncelle
    const key = `liked_${carId}`;
    if (newLiked) {
      localStorage.setItem(key, "1");
    } else {
      localStorage.removeItem(key);
    }

    startTransition(async () => {
      try {
        await toggleLike(carId, sessionKey);
      } catch {
        // Hata olursa geri al
        setLiked(!newLiked);
        setCount((c) => (newLiked ? c - 1 : c + 1));
      }
    });
  };

  return (
    <button
      onClick={handleLike}
      disabled={isPending}
      aria-label={liked ? "Beğeniyi geri al" : "Beğen"}
      className={`
        flex items-center gap-2.5 px-5 py-3 rounded-2xl font-semibold text-sm
        transition-all duration-200 select-none
        ${liked
          ? "bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20"
          : "bg-gray-800 border border-white/10 text-gray-400 hover:bg-gray-700 hover:text-white hover:border-white/20"
        }
        ${isPending ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      <span
        className={`text-xl transition-transform duration-200 ${animate ? "scale-150" : "scale-100"}`}
      >
        {liked ? "❤️" : "🤍"}
      </span>
      <span className={liked ? "text-rose-300" : ""}>
        {count > 0 ? count : ""} {liked ? "Beğenildi" : "Beğen"}
      </span>
    </button>
  );
}
