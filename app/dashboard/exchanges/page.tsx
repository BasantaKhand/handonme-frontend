"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getExchangeHistory,
  type ExchangeHistoryItem,
} from "@/lib/dashboardApi";
import {
  formatDate,
  resolveImageUrl,
  subjectEmoji,
} from "@/lib/utils";

function Stars({ n }: { n: number }) {
  return (
    <span className="text-gold">
      {"★".repeat(n)}
      <span className="text-mint-dark">{"★".repeat(5 - n)}</span>
    </span>
  );
}

export default function ExchangeHistoryPage() {
  const [items, setItems] = useState<ExchangeHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getExchangeHistory()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="font-display text-2xl font-extrabold text-dark">
        Exchange History
      </div>
      <p className="mb-7 mt-1 text-sm text-muted">
        Your completed exchanges and the reviews you exchanged.
      </p>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-[14px] bg-white" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-mint-dark bg-white py-16 text-center">
          <div className="text-4xl">🤝</div>
          <p className="mt-3 text-sm text-muted">
            No completed exchanges yet.{" "}
            <Link href="/search" className="font-semibold text-forest">
              Browse books
            </Link>{" "}
            to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const book = item.book;
            const cover = book?.photos?.[0] ? resolveImageUrl(book.photos[0]) : "";
            return (
              <div
                key={item.meetup._id}
                className="flex flex-col gap-4 rounded-[14px] border border-mint-dark bg-white p-5 shadow-card sm:flex-row"
              >
                <Link
                  href={book ? `/book/${book._id}` : "#"}
                  className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-mint text-4xl"
                >
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt={book?.title} className="h-full w-full object-cover" />
                  ) : (
                    <span aria-hidden>{subjectEmoji(book?.subject, book?.title)}</span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-dark">
                    {book?.title ?? "Book"}
                  </div>
                  <div className="text-sm text-muted">
                    Exchanged with{" "}
                    <span className="font-medium text-dark">
                      {item.otherUser?.name ?? "a user"}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    {formatDate(item.meetup.completedAt || item.meetup.date)} ·{" "}
                    {item.meetup.location}
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg bg-cream px-3 py-2 text-xs">
                      <div className="text-muted">Review you gave</div>
                      {item.reviewGiven ? (
                        <div className="mt-0.5">
                          <Stars n={item.reviewGiven.rating} />
                          {item.reviewGiven.comment && (
                            <span className="ml-1 text-mid">
                              {item.reviewGiven.comment}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="mt-0.5 text-muted">Not reviewed yet</div>
                      )}
                    </div>
                    <div className="rounded-lg bg-cream px-3 py-2 text-xs">
                      <div className="text-muted">Review you received</div>
                      {item.reviewReceived ? (
                        <div className="mt-0.5">
                          <Stars n={item.reviewReceived.rating} />
                          {item.reviewReceived.comment && (
                            <span className="ml-1 text-mid">
                              {item.reviewReceived.comment}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="mt-0.5 text-muted">Not reviewed yet</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
