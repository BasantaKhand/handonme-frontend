"use client";

import Link from "next/link";
import { resolveImageUrl, priceLabel, subjectEmoji } from "@/lib/utils";
import MeetupCard from "./MeetupCard";
import QuickActions from "./QuickActions";
import type { Book, Chat, Meetup } from "@/types";

interface ChatPanelProps {
  chat: Chat | null;
  meetup: Meetup | null;
  currentUserId?: string;
  onSchedule: () => void;
  onConfirm: () => void;
  onDecline: () => void;
  onComplete: () => void;
  onReview?: () => void;
  busy?: boolean;
}

export default function ChatPanel({
  chat,
  meetup,
  currentUserId,
  onSchedule,
  onConfirm,
  onDecline,
  onComplete,
  onReview,
  busy,
}: ChatPanelProps) {
  if (!chat) return null;

  const book = typeof chat.book === "object" ? (chat.book as Book) : null;
  const cover = book?.photos?.[0] ? resolveImageUrl(book.photos[0]) : "";

  return (
    <aside className="hidden min-h-0 w-[300px] shrink-0 flex-col overflow-y-auto border-l border-mint-dark bg-cream lg:flex">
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

      {/* Meetup section */}
      <div className="border-t border-mint-dark p-4">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
          Meetup
        </div>

        {meetup ? (
          <MeetupCard
            meetup={meetup}
            currentUserId={currentUserId}
            onConfirm={onConfirm}
            onDecline={onDecline}
            onComplete={onComplete}
            onReview={onReview}
            busy={busy}
          />
        ) : (
          <p className="mb-3 text-xs text-muted">No meetup scheduled yet.</p>
        )}

        <div className="mt-3">
          <QuickActions
            meetup={meetup}
            onSchedule={onSchedule}
            onComplete={onComplete}
            busy={busy}
          />
        </div>
      </div>
    </aside>
  );
}
