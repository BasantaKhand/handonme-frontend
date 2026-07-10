"use client";

import type { Meetup } from "@/types";

interface QuickActionsProps {
  meetup: Meetup | null;
  onSchedule: () => void;
  onComplete: () => void;
  busy?: boolean;
}

// Context-aware action buttons shown above the chat panel / input.
export default function QuickActions({
  meetup,
  onSchedule,
  onComplete,
  busy,
}: QuickActionsProps) {
  const canSchedule = !meetup || ["cancelled", "completed"].includes(meetup.status);
  const canComplete = meetup?.status === "confirmed";

  return (
    <div className="flex flex-wrap gap-2">
      {canSchedule && (
        <button
          type="button"
          onClick={onSchedule}
          disabled={busy}
          className="rounded-full border border-forest px-3 py-1.5 text-xs font-semibold text-forest hover:bg-mint disabled:opacity-60"
        >
          📅 Propose Meetup
        </button>
      )}
      {canComplete && (
        <button
          type="button"
          onClick={onComplete}
          disabled={busy}
          className="rounded-full bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
        >
          ✓ Mark Complete
        </button>
      )}
    </div>
  );
}
