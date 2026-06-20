import Link from "next/link";
import { MapPin, Eye } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { formatPrice, resolveImageUrl } from "@/lib/utils";
import type { Book } from "@/types";

const conditionVariant: Record<
  string,
  "success" | "default" | "warning" | "neutral"
> = {
  "Like New": "success",
  Good: "default",
  Fair: "warning",
  Worn: "neutral",
};

export default function BookCard({ book }: { book: Book }) {
  const cover = book.photos?.[0] ? resolveImageUrl(book.photos[0]) : "";

  return (
    <Link
      href={`/book/${book._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-mint-dark bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-mint">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={book.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl">
            📖
          </div>
        )}
        <span className="absolute left-2 top-2">
          <Badge variant={conditionVariant[book.condition] ?? "neutral"}>
            {book.condition}
          </Badge>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 font-semibold text-dark">{book.title}</h3>
        <p className="line-clamp-1 text-sm text-muted">{book.author}</p>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-bold text-forest">
            {formatPrice(book.price, book.exchangeType)}
          </span>
          <Badge variant="outline">{book.exchangeType}</Badge>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span className="flex items-center gap-1">
            <MapPin size={12} />
            {book.location || "Unknown"}
          </span>
          <span className="flex items-center gap-1">
            <Eye size={12} />
            {book.views ?? 0}
          </span>
        </div>
      </div>
    </Link>
  );
}
