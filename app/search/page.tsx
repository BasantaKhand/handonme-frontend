"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search as SearchIcon } from "lucide-react";
import api from "@/lib/api";
import BookGrid from "@/components/books/BookGrid";
import type { Book } from "@/types";

function SearchContent() {
  const params = useSearchParams();
  const initialQuery = params.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBooks = async (q: string) => {
    setLoading(true);
    try {
      const { data } = await api.get<{ data: Book[] }>("/books", {
        params: q ? { search: q } : {},
      });
      setBooks(data.data ?? []);
    } catch {
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-dark">Browse books</h1>
      <p className="mt-1 text-sm text-muted">
        Find your next read from the community.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchBooks(query);
        }}
        className="mt-6 flex max-w-xl items-center gap-2 rounded-full border border-mint-dark bg-white p-1.5 shadow-sm"
      >
        <SearchIcon size={18} className="ml-3 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, author, or subject"
          className="flex-1 bg-transparent px-2 py-2 text-sm text-dark placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          Search
        </button>
      </form>

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-mint-dark bg-white"
              />
            ))}
          </div>
        ) : (
          <BookGrid
            books={books}
            emptyMessage="No books match your search yet."
          />
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
      <SearchContent />
    </Suspense>
  );
}
