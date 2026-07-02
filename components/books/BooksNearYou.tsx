"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getBooks } from "@/lib/bookApi";
import BookGrid from "@/components/books/BookGrid";
import type { Book } from "@/types";

export default function BooksNearYou({ limit = 4 }: { limit?: number }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // "Books Near You" shows the latest available listings.
        const { books } = await getBooks({ status: "Available" });
        setBooks(books.slice(0, limit));
      } catch {
        setBooks([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [limit]);

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <div className="mb-3 inline-block rounded-full bg-mint px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-forest">
            Near You
          </div>
          <h2 className="font-display text-3xl font-bold text-dark md:text-4xl">
            Books in Kathmandu
          </h2>
        </div>
        <Link
          href="/search"
          className="hidden shrink-0 rounded-full border-2 border-forest px-[18px] py-[9px] text-[13px] font-semibold text-forest hover:bg-mint sm:inline-block"
        >
          View All →
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: limit }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-[14px] border border-mint-dark bg-white"
            />
          ))}
        </div>
      ) : (
        <BookGrid
          books={books}
          columns={4}
          emptyMessage="No books listed yet — be the first to list one!"
        />
      )}
    </section>
  );
}
