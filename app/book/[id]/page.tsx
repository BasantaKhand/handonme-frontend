"use client";

import { use, useEffect, useState } from "react";
import { MapPin, Eye, MessageCircle, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatPrice, getInitials, resolveImageUrl } from "@/lib/utils";
import type { Book, User } from "@/types";

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<{ data: Book }>(`/books/${id}`);
        setBook(data.data);
      } catch {
        setBook(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center">
        <p className="text-lg text-muted">This book could not be found.</p>
      </div>
    );
  }

  const seller = typeof book.seller === "object" ? (book.seller as User) : null;
  const cover = book.photos?.[0] ? resolveImageUrl(book.photos[0]) : "";

  const startChat = async () => {
    try {
      await api.post("/chats", {
        book: book._id,
        recipient: seller?._id,
      });
      toast.success("Chat started — check your Messages.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start chat"
      );
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-mint-dark bg-mint">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt={book.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-6xl">
                📖
              </div>
            )}
          </div>
          {book.photos?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {book.photos.slice(0, 4).map((p, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={resolveImageUrl(p)}
                  alt=""
                  className="h-16 w-16 rounded-lg border border-mint-dark object-cover"
                />
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">{book.condition}</Badge>
            <Badge variant="outline">{book.exchangeType}</Badge>
            <Badge variant="neutral">{book.status}</Badge>
          </div>

          <h1 className="mt-3 text-3xl font-bold text-dark">{book.title}</h1>
          <p className="mt-1 text-muted">by {book.author}</p>

          <p className="mt-4 text-3xl font-extrabold text-forest">
            {formatPrice(book.price, book.exchangeType)}
          </p>

          <div className="mt-4 flex items-center gap-4 text-sm text-muted">
            <span className="flex items-center gap-1">
              <MapPin size={14} /> {book.location || "Unknown"}
            </span>
            <span className="flex items-center gap-1">
              <Eye size={14} /> {book.views ?? 0} views
            </span>
          </div>

          {book.description && (
            <p className="mt-5 text-sm leading-relaxed text-mid">
              {book.description}
            </p>
          )}

          {/* Seller */}
          {seller && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-mint-dark bg-white p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-light text-sm font-semibold text-white">
                {getInitials(seller.name)}
              </span>
              <div className="flex-1">
                <p className="font-medium text-dark">{seller.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  {seller.rating ?? 0} · {seller.totalExchanges ?? 0} exchanges
                </p>
              </div>
            </div>
          )}

          <Button onClick={startChat} className="mt-6 w-full" size="lg">
            <MessageCircle size={18} />
            Message seller
          </Button>
        </div>
      </div>
    </div>
  );
}
