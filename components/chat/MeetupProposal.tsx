"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Modal from "@/components/ui/Modal";
import { getSafeSpots } from "@/lib/meetupApi";
import { useChatStore } from "@/store/useChatStore";
import { cn } from "@/lib/utils";
import type { Meetup, SafeSpot } from "@/types";

interface MeetupProposalProps {
  open: boolean;
  onClose: () => void;
  chatId: string;
  city?: string;
  onProposed?: (meetup: Meetup) => void;
}

const SPOT_ICON: Record<string, string> = {
  library: "📚",
  campus: "🎓",
  cafe: "☕",
  public: "📍",
};

export default function MeetupProposal({
  open,
  onClose,
  chatId,
  city,
  onProposed,
}: MeetupProposalProps) {
  const proposeMeetup = useChatStore((s) => s.proposeMeetup);
  const [spots, setSpots] = useState<SafeSpot[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [safeSpot, setSafeSpot] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load suggested safe spots (filtered to the user's city when known).
  useEffect(() => {
    if (!open) return;
    getSafeSpots(city).then(setSpots).catch(() => setSpots([]));
  }, [open, city]);

  const chooseSpot = (spot: SafeSpot) => {
    setLocation(spot.name);
    setSafeSpot(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !location.trim()) {
      toast.error("Please pick a date and a location.");
      return;
    }
    setSubmitting(true);
    const meetup = await proposeMeetup(chatId, date, time, location.trim(), safeSpot);
    setSubmitting(false);
    if (meetup) {
      toast.success("Meetup proposed!");
      onProposed?.(meetup);
      onClose();
      // Reset for next time.
      setDate("");
      setTime("");
      setLocation("");
      setSafeSpot(false);
    } else {
      toast.error("Could not propose the meetup.");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Schedule a Meetup">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-mid">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-mint-dark px-3 py-2 text-sm focus:border-forest focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-mid">Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full rounded-lg border border-mint-dark px-3 py-2 text-sm focus:border-forest focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-mid">Location</label>
          <input
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setSafeSpot(false);
            }}
            placeholder="Where would you like to meet?"
            className="w-full rounded-lg border border-mint-dark px-3 py-2 text-sm focus:border-forest focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-mid">
            🛡️ Suggested Safe Spots
            {city && <span className="font-normal text-muted">· {city}</span>}
          </div>
          {spots.length ? (
            <div className="flex flex-wrap gap-2">
              {spots.map((spot) => (
                <button
                  key={spot._id}
                  type="button"
                  onClick={() => chooseSpot(spot)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    location === spot.name
                      ? "border-forest bg-forest text-white"
                      : "border-mint-dark bg-white text-mid hover:border-forest hover:bg-mint"
                  )}
                >
                  {SPOT_ICON[spot.type] ?? "📍"} {spot.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted">No suggested spots for this area.</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
        >
          {submitting ? "Proposing…" : "Propose Meetup"}
        </button>
      </form>
    </Modal>
  );
}
