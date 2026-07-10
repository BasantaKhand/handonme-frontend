"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Star } from "lucide-react";
import { getToken } from "@/lib/api";
import { createReview } from "@/lib/reviewApi";
import { cn } from "@/lib/utils";

function CompleteContent() {
  const router = useRouter();
  const params = useSearchParams();

  const meetupId = params.get("meetupId") || "";
  const reviewedUser = params.get("user") || "";
  const otherName = params.get("name") || "the other person";
  const bookTitle = params.get("book") || "your book";
  const price = Number(params.get("price") || 0);

  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Rough savings estimate vs buying a new copy (used books ≈ 40% of new).
  const estimatedNew = price > 0 ? Math.round(price / 0.4) : 0;
  const savings = estimatedNew - price;

  const submit = async () => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    if (!reviewedUser || !meetupId) {
      toast.error("Missing review details.");
      router.push("/dashboard");
      return;
    }
    setSubmitting(true);
    try {
      await createReview(reviewedUser, rating, comment.trim(), meetupId);
      toast.success("Thanks for your review! 🎉");
      router.push("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit review"
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-5 py-12">
      <div className="rounded-2xl border border-mint-dark bg-white p-8 text-center shadow-card">
        <div className="text-6xl">🎉</div>
        <h1 className="font-display mt-3 text-2xl font-extrabold text-dark">
          Exchange Complete!
        </h1>
        <p className="mt-2 text-sm text-muted">
          You completed the exchange for{" "}
          <span className="font-semibold text-dark">{bookTitle}</span> with{" "}
          <span className="font-semibold text-dark">{otherName}</span>.
        </p>

        {savings > 0 && (
          <div className="mx-auto mt-5 inline-block rounded-xl bg-mint px-5 py-3">
            <div className="text-xs uppercase tracking-wide text-forest">
              You saved approximately
            </div>
            <div className="font-display text-2xl font-extrabold text-forest">
              Rs. {savings.toLocaleString()}
            </div>
            <div className="text-[11px] text-muted">vs. buying a new copy</div>
          </div>
        )}

        {/* Star rating */}
        <div className="mt-7">
          <div className="mb-2 text-sm font-semibold text-dark">
            Rate your exchange with {otherName}
          </div>
          <div className="flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className="p-1"
              >
                <Star
                  size={30}
                  className={cn(
                    "transition-colors",
                    (hover || rating) >= n
                      ? "fill-gold text-gold"
                      : "text-mint-dark"
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Review text */}
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder={`How was your exchange with ${otherName}?`}
          className="mt-4 w-full rounded-xl border border-mint-dark px-4 py-3 text-sm text-dark placeholder:text-muted focus:border-forest focus:outline-none"
        />

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="flex-1 rounded-full border border-mint-dark px-4 py-2.5 text-sm font-semibold text-mid hover:border-forest hover:text-forest"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="flex-[2] rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
          >
            {submitting ? "Submitting…" : "Submit Review"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CompletePage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-muted">Loading…</div>}
    >
      <CompleteContent />
    </Suspense>
  );
}
