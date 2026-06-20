"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Repeat, Star, Plus } from "lucide-react";
import api from "@/lib/api";
import { getToken } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import BookGrid from "@/components/books/BookGrid";
import { getInitials } from "@/lib/utils";
import type { Book } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const { user, initialized, loadUser } = useAuthStore();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    if (!initialized) loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const currentId = user?._id || user?.id;
    if (!currentId) return;
    (async () => {
      try {
        const { data } = await api.get<{ data: Book[] }>("/books", {
          params: { seller: currentId },
        });
        setBooks(data.data ?? []);
      } catch {
        setBooks([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const stats = [
    { icon: BookOpen, label: "Listings", value: books.length },
    { icon: Repeat, label: "Exchanges", value: user?.totalExchanges ?? 0 },
    { icon: Star, label: "Rating", value: user?.rating ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-light text-lg font-semibold text-white">
            {getInitials(user?.name)}
          </span>
          <div>
            <h1 className="text-2xl font-bold text-dark">
              {user?.name || "Your dashboard"}
            </h1>
            <p className="text-sm text-muted">{user?.email}</p>
          </div>
        </div>
        <Link
          href="/list"
          className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          <Plus size={16} /> List a Book
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-mint-dark bg-white p-5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-forest">
              <Icon size={22} />
            </span>
            <div>
              <p className="text-2xl font-bold text-dark">{value}</p>
              <p className="text-sm text-muted">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Listings */}
      <h2 className="mt-10 text-xl font-semibold text-dark">Your listings</h2>
      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-mint-dark bg-white"
              />
            ))}
          </div>
        ) : (
          <BookGrid
            books={books}
            emptyMessage="You haven't listed any books yet."
          />
        )}
      </div>
    </div>
  );
}
