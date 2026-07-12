"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { getWishlist, removeFromWishlist } from "@/lib/dashboardApi";
import BookCard from "@/components/books/BookCard";
import type { Book } from "@/types";

export default function WishlistPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    getWishlist()
      .then(setBooks)
      .catch(() => setBooks([]))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (bookId: string) => {
    setRemoving(bookId);
    try {
      await removeFromWishlist(bookId);
      setBooks((prev) => prev.filter((b) => b._id !== bookId));
      toast.success("Removed from wishlist");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <>
      <div className="font-display text-2xl font-extrabold text-dark">Wishlist</div>
      <p className="mb-7 mt-1 text-sm text-muted">Books you&apos;ve saved for later.</p>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-[14px] bg-white" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-mint-dark bg-white py-16 text-center">
          <div className="text-4xl">❤️</div>
          <p className="mt-3 text-sm text-muted">
            No saved books yet.{" "}
            <Link href="/search" className="font-semibold text-forest">
              Browse books
            </Link>{" "}
            to find some!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b) => (
            <div key={b._id} className="flex flex-col gap-2">
              <BookCard book={b} />
              <button
                type="button"
                onClick={() => remove(b._id)}
                disabled={removing === b._id}
                className="rounded-full border-2 border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
              >
                {removing === b._id ? "Removing…" : "♥ Remove"}
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
