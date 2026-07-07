"use client";

import Link from "next/link";
import { resolveImageUrl, priceLabel, subjectEmoji, formatDate } from "@/lib/utils";
import type { Book, Chat, Message } from "@/types";

interface ChatPanelProps {
  chat: Chat | null;
  messages: Message[];
  onComplete: () => void;
}

export default function ChatPanel({ chat, messages, onComplete }: ChatPanelProps) {
  if (!chat) return null;

  const book = typeof chat.book === "object" ? (chat.book as Book) : null;
  const cover = book?.photos?.[0] ? resolveImageUrl(book.photos[0]) : "";

  // Most recent meetup proposal, if any, drives the "scheduled" section.
  const meetupMsg = [...messages]
    .reverse()
    .find((m) => m.messageType === "meetup_proposal");
  const meetup = meetupMsg?.meetup;

  const completed = chat.status === "completed";

  return (
    <aside className="hidden w-[300px] shrink-0 flex-col border-l border-mint-dark bg-cream lg:flex">
      <div className="border-b border-mint-dark p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-muted">
          About this book
        </div>
      </div>

      {book ? (
        <div className="p-4">
          <Link href={`/book/${book._id}`} className="block">
            <div className="flex h-36 items-center justify-center overflow-hidden rounded-xl bg-mint text-5xl">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt={book.title} className="h-full w-full object-cover" />
              ) : (
                <span aria-hidden>{subjectEmoji(book.subject, book.title)}</span>
              )}
            </div>
            <div className="mt-3 font-semibold text-dark">{book.title}</div>
          </Link>
          <div className="mt-1 text-lg font-bold text-forest">
            {priceLabel(book.price, book.exchangeType)}
          </div>
        </div>
      ) : (
        <div className="p-4 text-sm text-muted">No book linked to this chat.</div>
      )}

      {/* Meetup details, when one has been proposed. */}
      <div className="border-t border-mint-dark p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
          Meetup
        </div>
        {meetup ? (
          <div className="rounded-lg bg-mint px-3 py-2.5 text-sm text-dark">
            📍 {[formatDate(meetup.date), meetup.time, meetup.location].filter(Boolean).join(" · ")}
          </div>
        ) : (
          <p className="text-xs text-muted">No meetup scheduled yet.</p>
        )}
      </div>

      <div className="mt-auto border-t border-mint-dark p-4">
        <button
          type="button"
          onClick={onComplete}
          disabled={completed}
          className="w-full rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-deep disabled:cursor-default disabled:opacity-60"
        >
          {completed ? "✓ Exchange Completed" : "Mark as Complete"}
        </button>
      </div>
    </aside>
  );
}
