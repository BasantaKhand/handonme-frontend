"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";

// The "Get Started" CTA only makes sense for logged-out visitors.
export default function HomeCTA() {
  const { isAuthenticated, initialized } = useAuthStore();

  // Hide once we know the user is signed in.
  if (initialized && isAuthenticated) return null;

  return (
    <section className="bg-forest px-5 py-16 text-center md:px-12">
      <div className="font-display mb-3 text-3xl font-extrabold text-white md:text-4xl">
        Ready to swap your first book?
      </div>
      <div className="mb-8 text-base text-white/80">
        Join 1,800+ students already saving money on books in Nepal
      </div>
      <div className="flex flex-col justify-center gap-4 sm:flex-row">
        <Link
          href="/signup"
          className="rounded-full bg-white px-9 py-4 text-base font-semibold text-forest hover:bg-mint"
        >
          Get Started Free
        </Link>
        <Link
          href="/search"
          className="rounded-full border-2 border-white/50 px-9 py-4 text-base font-semibold text-white hover:bg-white/10"
        >
          Browse Books
        </Link>
      </div>
    </section>
  );
}
