"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api";
import { getBookById } from "@/lib/bookApi";
import { createChat } from "@/lib/chatApi";
import { getUserReviews } from "@/lib/reviewApi";
import { addToWishlist, removeFromWishlist, getWishlist } from "@/lib/dashboardApi";
import { useAuthStore } from "@/store/useAuthStore";
import toast from "react-hot-toast";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import {
  formatDate,
  getInitials,
  priceLabel,
  resolveImageUrl,
  subjectEmoji,
  timeAgo,
} from "@/lib/utils";
import type { Book, Review, User } from "@/types";

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);

  // Fetching the book also increments its view count on the backend.
  useEffect(() => {
    (async () => {
      try {
        setBook(await getBookById(id));
      } catch {
        setBook(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Load the seller's reviews once the book (and thus seller) is known.
  useEffect(() => {
    const s = book && typeof book.seller === "object" ? (book.seller as User) : null;
    if (!s?._id) return;
    getUserReviews(s._id)
      .then(setReviews)
      .catch(() => setReviews([]));
  }, [book]);

  // Reflect whether this book is already in the user's wishlist.
  useEffect(() => {
    if (!getToken()) return;
    getWishlist()
      .then((list) => setInWishlist(list.some((b) => b._id === id)))
      .catch(() => {});
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-12">
        <div className="h-96 animate-pulse rounded-[14px] bg-white" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="mx-auto max-w-[1400px] px-5 py-20 text-center md:px-12">
        <p className="text-lg text-muted">This book could not be found.</p>
        <Link href="/search" className="mt-3 inline-block font-semibold text-forest">
          ← Back to browse
        </Link>
      </div>
    );
  }

  const seller = typeof book.seller === "object" ? (book.seller as User) : null;
  const sellerId = seller?._id ?? (typeof book.seller === "string" ? book.seller : "");
  const currentId = currentUser?._id || currentUser?.id;
  const isOwner = Boolean(currentId && sellerId && currentId === sellerId);
  const mainPhoto = book.photos?.[activePhoto] ? resolveImageUrl(book.photos[activePhoto]) : "";
  const emoji = subjectEmoji(book.subject, book.title);

  // Add/remove this book from the wishlist.
  const toggleWishlist = async () => {
    if (!getToken()) {
      toast.error("Please log in to save books.");
      router.push("/login");
      return;
    }
    setWishBusy(true);
    try {
      if (inWishlist) {
        await removeFromWishlist(book._id);
        setInWishlist(false);
        toast.success("Removed from wishlist");
      } else {
        await addToWishlist(book._id);
        setInWishlist(true);
        toast.success("Saved to wishlist");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update wishlist"
      );
    } finally {
      setWishBusy(false);
    }
  };

  // Create (or reuse) a chat with the seller, then open it. `intent=swap`
  // lets the chat page post a swap proposal. Requires being logged in.
  const contactSeller = async (intent?: "swap") => {
    if (!getToken()) {
      toast.error("Please log in to message the seller.");
      router.push("/login");
      return;
    }
    if (!seller?._id) {
      toast.error("Seller information is unavailable.");
      return;
    }
    try {
      const chat = await createChat(book._id, seller._id);
      const query = new URLSearchParams({
        chat: chat._id,
        ...(intent ? { intent } : {}),
      });
      router.push(`/chat?${query.toString()}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start the chat"
      );
    }
  };

  return (
    <>
      {/* Breadcrumb */}
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-2 px-5 pt-5 text-[13px] text-muted md:px-12">
        <Link href="/" className="text-forest">Home</Link>
        <span>›</span>
        <Link href="/search" className="text-forest">Browse</Link>
        <span>›</span>
        <span>{book.title}</span>
        <Link
          href="/search"
          className="ml-auto font-semibold text-forest hover:underline"
        >
          ← Back to results
        </Link>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-10 md:grid-cols-[1fr_380px] md:px-12">
        {/* Left: gallery + description */}
        <div>
          <div className="flex h-[360px] items-center justify-center overflow-hidden rounded-[14px] bg-mint text-[100px]">
            {mainPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mainPhoto} alt={book.title} className="h-full w-full object-cover" />
            ) : (
              <span aria-hidden>{emoji}</span>
            )}
          </div>

          {book.photos && book.photos.length > 1 && (
            <div className="mt-3 flex gap-2.5">
              {book.photos.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActivePhoto(i)}
                  className={
                    "h-[72px] w-[72px] overflow-hidden rounded-lg border-2 transition-colors " +
                    (i === activePhoto ? "border-forest" : "border-transparent hover:border-forest")
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={resolveImageUrl(p)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-7">
            <div className="font-display mb-3 text-lg font-bold text-dark">Description</div>
            <p className="text-sm leading-relaxed text-muted">
              {book.description || "No description provided for this listing."}
            </p>
          </div>
        </div>

        {/* Right: purchase panel */}
        <div>
          <div className="font-display text-3xl font-extrabold text-forest">
            {priceLabel(book.price, book.exchangeType)}
          </div>
          <div className="font-display my-2 text-[22px] font-bold text-dark">
            {book.title}
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge variant="green">✓ {book.status}</Badge>
            <Badge variant="green">{book.condition}</Badge>
            {book.exchangeType !== "Cash" && (
              <Badge variant="blue">
                {book.exchangeType === "Both" ? "Cash + Swap" : book.exchangeType}
              </Badge>
            )}
          </div>

          {/* Social proof — viewer interest + verified-seller reassurance. */}
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
            <span>👀 {(book.views ?? 0) + 1} people viewed this book</span>
            {seller?.verificationBadge && seller.verificationBadge !== "None" && (
              <span className="font-semibold text-forest">
                ✓ Listed by a verified seller
              </span>
            )}
          </div>

          <table className="w-full border-collapse">
            <tbody>
              <SpecRow label="Author" value={book.author} />
              {book.edition && <SpecRow label="Edition" value={book.edition} />}
              {book.subject && <SpecRow label="Subject" value={book.subject} />}
              <SpecRow label="Condition" value={book.condition} />
              <SpecRow label="Exchange Type" value={book.exchangeType} />
              {book.location && <SpecRow label="Location" value={book.location} />}
              <SpecRow label="Listed" value={timeAgo(book.createdAt) || formatDate(book.createdAt)} />
            </tbody>
          </table>

          {/* Seller box */}
          {seller && (
            <div className="mt-4 rounded-xl bg-mint p-5">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest text-lg font-bold text-white">
                  {getInitials(seller.name)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[15px] font-bold text-dark">
                    {seller.name}
                    {seller.verificationBadge && seller.verificationBadge !== "None" && (
                      <Badge variant="verified" className="px-2 py-0.5 text-[10px]">
                        ✓ Verified
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted">
                    ⭐ {seller.rating?.toFixed(1) ?? "New"} · {seller.totalExchanges ?? 0} exchanges
                  </div>
                </div>
              </div>
              {seller.location && (
                <div className="text-xs text-muted">📍 {seller.location}</div>
              )}
              <button
                type="button"
                onClick={() => setReviewsOpen(true)}
                className="mt-3 text-xs font-semibold text-forest hover:underline"
              >
                View Reviews ({reviews.length})
              </button>
            </div>
          )}

          {isOwner ? (
            // The owner viewing their own listing gets management actions.
            <div className="mt-4 space-y-2">
              <div className="rounded-[10px] bg-mint px-3.5 py-3 text-xs text-forest">
                📖 This is your listing.
              </div>
              <Button className="w-full" onClick={() => router.push(`/list?edit=${book._id}`)}>
                ✏️ Edit Listing
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-4 flex gap-2.5">
                {book.exchangeType !== "Cash" && (
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => contactSeller("swap")}
                  >
                    🔄 Propose Swap
                  </Button>
                )}
                <Button className="flex-1" onClick={() => contactSeller()}>
                  💬 Message Seller
                </Button>
              </div>
              <Button
                variant="ghost"
                className="mt-2 w-full"
                onClick={toggleWishlist}
                disabled={wishBusy}
              >
                {inWishlist ? "♥ Remove from Wishlist" : "🔖 Save to Wishlist"}
              </Button>

              <div className="mt-4 rounded-[10px] bg-mint px-3.5 py-3 text-xs text-forest">
                🛡️ <strong>Safety Note:</strong> Always meet in a public place.
                HandOnMe will suggest a safe spot near you when you schedule a meetup.
              </div>
            </>
          )}
        </div>
      </div>

      <Modal
        open={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
        title={`Reviews for ${seller?.name ?? "seller"}`}
      >
        {reviews.length === 0 ? (
          <p className="text-sm text-muted">No reviews yet.</p>
        ) : (
          <div className="max-h-[60vh] space-y-4 overflow-y-auto">
            {reviews.map((r) => {
              const reviewer =
                typeof r.reviewer === "object" ? (r.reviewer as User) : null;
              return (
                <div
                  key={r._id}
                  className="border-b border-mint-dark pb-3 last:border-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-dark">
                      {reviewer?.name ?? "User"}
                    </span>
                    <span className="text-xs text-gold">
                      {"★".repeat(r.rating)}
                      <span className="text-mint-dark">
                        {"★".repeat(5 - r.rating)}
                      </span>
                    </span>
                  </div>
                  {r.comment && (
                    <p className="mt-1 text-sm text-muted">{r.comment}</p>
                  )}
                  <p className="mt-1 text-[11px] text-muted">
                    {formatDate(r.createdAt)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td className="w-2/5 border-b border-mint-dark py-2.5 text-sm text-muted">
        {label}
      </td>
      <td className="border-b border-mint-dark py-2.5 text-sm font-semibold text-dark">
        {value}
      </td>
    </tr>
  );
}
