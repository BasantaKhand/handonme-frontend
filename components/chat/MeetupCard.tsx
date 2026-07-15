"use client";

import { cn, formatDate } from "@/lib/utils";
import type { Meetup, MeetupStatus, User } from "@/types";

interface MeetupCardProps {
  meetup: Meetup;
  currentUserId?: string;
  onConfirm: () => void;
  onDecline: () => void;
  onComplete: () => void;
  onReview?: () => void;
  busy?: boolean;
}

const STATUS_STYLE: Record<MeetupStatus, string> = {
  proposed: "bg-gold/20 text-gold-dark",
  confirmed: "bg-mint text-forest",
  completed: "bg-forest text-white",
  cancelled: "bg-red-100 text-red-500",
};

const asId = (v: string | User | undefined): string =>
  typeof v === "object" ? (v?._id ?? "") : (v ?? "");

export default function MeetupCard({
  meetup,
  currentUserId,
  onConfirm,
  onDecline,
  onComplete,
  onReview,
  busy,
}: MeetupCardProps) {
  const isRecipient = asId(meetup.proposedTo) === currentUserId;
  const iCompleted = meetup.completedBy?.some((u) => asId(u) === currentUserId);

  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        meetup.status === "cancelled"
          ? "border-red-200 bg-red-50"
          : "border-mint-dark bg-white"
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-dark">📅 Meetup</span>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
            STATUS_STYLE[meetup.status]
          )}
        >
          {meetup.status}
        </span>
      </div>

      <div className="space-y-1 text-sm text-mid">
        <div>🗓️ {formatDate(meetup.date)}{meetup.time ? ` · ${meetup.time}` : ""}</div>
        <div className="flex items-center gap-1.5">
          📍 {meetup.location}
          {meetup.safeSpot && (
            <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold text-forest">
              🛡️ Safe Spot
            </span>
          )}
        </div>
      </div>

      {/* Recipient actions for a fresh proposal. */}
      {meetup.status === "proposed" && isRecipient && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="flex-1 rounded-full bg-forest px-3 py-2 text-xs font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={onDecline}
            disabled={busy}
            className="flex-1 rounded-full border border-mint-dark px-3 py-2 text-xs font-semibold text-mid hover:border-red-300 hover:text-red-500 disabled:opacity-60"
          >
            Decline
          </button>
        </div>
      )}

      {meetup.status === "proposed" && !isRecipient && (
        <p className="mt-3 text-xs text-muted">Waiting for the other person to confirm…</p>
      )}

      {/* Completion once confirmed. */}
      {meetup.status === "confirmed" && (
        <div className="mt-3">
          <button
            type="button"
            onClick={onComplete}
            disabled={busy || iCompleted}
            className="w-full rounded-full bg-forest px-3 py-2 text-xs font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
          >
            {iCompleted ? "Waiting for the other person…" : "Mark as Complete"}
          </button>
          <div className="mt-2 text-[11px] text-muted">
            {meetup.completedBy?.length ?? 0} of 2 marked complete
          </div>
        </div>
      )}

      {meetup.status === "completed" && (
        <div className="mt-3">
          <p className="text-xs font-medium text-forest">✓ Exchange completed</p>
          {onReview && (
            <button
              type="button"
              onClick={onReview}
              className="mt-2 w-full rounded-full border border-forest px-3 py-2 text-xs font-semibold text-forest hover:bg-mint"
            >
              ⭐ Leave a Review
            </button>
          )}
        </div>
      )}
    </div>
  );
}
