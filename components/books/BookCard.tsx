import Link from "next/link";
import Badge from "@/components/ui/Badge";
import { resolveImageUrl, subjectEmoji, priceLabel } from "@/lib/utils";
import type { Book, User } from "@/types";

const conditionVariant: Record<string, "green" | "warn" | "red"> = {
  "Like New": "green",
  Good: "green",
  Fair: "warn",
  Worn: "red",
};

export default function BookCard({ book }: { book: Book }) {
  const cover = book.photos?.[0] ? resolveImageUrl(book.photos[0]) : "";
  const seller = typeof book.seller === "object" ? (book.seller as User) : null;
  // Highlight very recent listings (last 24h) so they stand out in the grid.
  const isNew = book.createdAt
    ? Date.now() - new Date(book.createdAt).getTime() < 24 * 60 * 60 * 1000
    : false;
  const swapLabel =
    book.exchangeType === "Swap"
      ? "Swap Only"
      : book.exchangeType === "Both"
        ? "Cash + Swap"
        : book.exchangeType === "Free"
          ? "Free"
          : null;

  return (
    <Link
      href={`/book/${book._id}`}
      className="group block overflow-hidden rounded-[14px] border border-mint-dark bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-card-lg"
    >
      {/* Thumbnail */}
      <div className="relative flex h-40 items-center justify-center bg-mint text-6xl">
        {isNew && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-card">
            New
          </span>
        )}
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={book.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden>{subjectEmoji(book.subject, book.title)}</span>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-display mb-1 line-clamp-2 text-[15px] font-semibold leading-tight text-dark">
          {book.title}
        </h3>
        <p className="mb-2.5 line-clamp-1 text-xs text-muted">{book.author}</p>
        <div className="text-xl font-bold text-forest">
          {priceLabel(book.price, book.exchangeType)}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge variant={conditionVariant[book.condition] ?? "neutral"}>
            {book.condition}
          </Badge>
          {swapLabel && book.exchangeType !== "Free" && (
            <Badge variant="warn">{swapLabel}</Badge>
          )}
          {book.location && <Badge variant="outline">{book.location}</Badge>}
        </div>

        {seller && (
          <div className="mt-2 flex items-center gap-1 text-xs text-muted">
            <span className="text-gold">⭐</span>
            {seller.rating ? seller.rating.toFixed(1) : "New"} · {seller.name}
            {seller.verificationBadge && seller.verificationBadge !== "None" && (
              <Badge variant="verified" className="ml-1 px-1.5 py-0.5 text-[10px]">
                ✓
              </Badge>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
