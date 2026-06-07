"use client";

import { useState, useTransition } from "react";
import { addComment } from "@/app/actions/car";

interface CommentFormProps {
  carId: string;
}

export default function CommentForm({ carId }: CommentFormProps) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData();
    formData.append("car_id", carId);
    formData.append("content", content);
    formData.append("name", name || "Misafir");

    startTransition(async () => {
      const result = await addComment(formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setContent("");
        setTimeout(() => setSuccess(false), 3000);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-3">
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="Adınız (isteğe bağlı)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
          className="flex-1 px-4 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>
      <div className="flex gap-3 items-start">
        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm flex-shrink-0 mt-1">
          💬
        </div>
        <div className="flex-1">
          <textarea
            placeholder="Yorumunuzu yazın..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={3}
            maxLength={500}
            className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors resize-none"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-600">{content.length}/500</span>
            <button
              type="submit"
              disabled={isPending || !content.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all flex items-center gap-2"
            >
              {isPending ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Gönderiliyor...
                </>
              ) : (
                "Yorum Yap →"
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Feedback */}
      {success && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
          ✅ Yorumunuz eklendi!
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          ❌ {error}
        </div>
      )}
    </form>
  );
}
