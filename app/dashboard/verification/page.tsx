"use client";

import { useAuthStore } from "@/store/useAuthStore";
import Badge from "@/components/ui/Badge";

const levels: { badge: string; label: string; desc: string }[] = [
  { badge: "Email", label: "Email Verified", desc: "Confirmed via OTP at signup." },
  { badge: "Student", label: "Student Verified", desc: "Upload a student ID to unlock." },
  { badge: "Trusted", label: "Trusted Member", desc: "Earned through completed exchanges and reviews." },
];

export default function VerificationPage() {
  const user = useAuthStore((s) => s.user);
  const current = user?.verificationBadge ?? "None";

  return (
    <>
      <div className="font-display text-2xl font-extrabold text-dark">Verification</div>
      <p className="mb-7 mt-1 text-sm text-muted">
        Build trust with buyers and sellers by verifying your identity.
      </p>

      <div className="mb-6 rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{user?.isVerified ? "✅" : "⏳"}</div>
          <div>
            <div className="font-bold text-dark">
              {user?.isVerified ? "Your account is verified" : "Not verified yet"}
            </div>
            <div className="mt-1">
              {current !== "None" ? (
                <Badge variant="verified">✓ {current} Verified</Badge>
              ) : (
                <Badge variant="outline">Unverified</Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {levels.map((l) => {
          const achieved =
            current === l.badge ||
            (l.badge === "Email" && user?.isVerified) ||
            (l.badge === "Student" && current === "Trusted");
          return (
            <div
              key={l.badge}
              className="flex items-center justify-between rounded-[14px] border border-mint-dark bg-white p-5 shadow-card"
            >
              <div>
                <div className="font-semibold text-dark">{l.label}</div>
                <div className="text-xs text-muted">{l.desc}</div>
              </div>
              <span className="text-sm">
                {achieved ? (
                  <span className="font-semibold text-forest">✓ Done</span>
                ) : (
                  <span className="text-muted">Locked</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
