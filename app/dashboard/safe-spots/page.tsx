"use client";

import { useEffect, useState } from "react";
import { getSafeSpots } from "@/lib/meetupApi";
import { useAuthStore } from "@/store/useAuthStore";
import type { SafeSpot } from "@/types";

const SPOT_ICON: Record<string, string> = {
  library: "📚",
  campus: "🎓",
  cafe: "☕",
  public: "📍",
};

export default function SafeSpotsPage() {
  const user = useAuthStore((s) => s.user);
  const [spots, setSpots] = useState<SafeSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState<string | "">("");

  useEffect(() => {
    setLoading(true);
    getSafeSpots(city || undefined)
      .then(setSpots)
      .catch(() => setSpots([]))
      .finally(() => setLoading(false));
  }, [city]);

  return (
    <>
      <div className="font-display text-2xl font-extrabold text-dark">Safe Spots</div>
      <p className="mb-5 mt-1 text-sm text-muted">
        Suggested public places to meet safely for an exchange.
      </p>

      <div className="mb-5 flex flex-wrap gap-2">
        {["", "Kathmandu", "Lalitpur", "Pokhara", "Bhaktapur"].map((c) => (
          <button
            key={c || "all"}
            onClick={() => setCity(c)}
            className={
              city === c
                ? "rounded-full border-2 border-forest bg-forest px-3.5 py-1.5 text-[13px] font-semibold text-white"
                : "rounded-full border-2 border-mint-dark bg-white px-3.5 py-1.5 text-[13px] font-medium text-mid hover:border-forest"
            }
          >
            {c || "All"}
            {c === "" && user?.location ? "" : ""}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-[14px] bg-white" />
          ))}
        </div>
      ) : spots.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-mint-dark bg-white py-16 text-center">
          <div className="text-4xl">📍</div>
          <p className="mt-3 text-sm text-muted">No safe spots listed for this area yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spots.map((s) => (
            <div key={s._id} className="rounded-[14px] border border-mint-dark bg-white p-5 shadow-card">
              <div className="text-2xl">{SPOT_ICON[s.type] ?? "📍"}</div>
              <div className="mt-2 font-semibold text-dark">{s.name}</div>
              <div className="text-xs text-muted">
                {s.address ? `${s.address} · ` : ""}
                {s.city}
              </div>
              <div className="mt-2 inline-block rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold capitalize text-forest">
                {s.type}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
