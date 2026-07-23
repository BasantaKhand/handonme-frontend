"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/store/useAuthStore";

const OTP_LENGTH = 6;

function VerifyContent() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") || "";

  const { verifyOTP, resendOTP, isLoading } = useAuthStore();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [seconds, setSeconds] = useState(300);
  const [resending, setResending] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const filled = digits.filter(Boolean).length;
  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  const focusInput = (i: number) => inputs.current[i]?.focus();

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < OTP_LENGTH - 1) focusInput(index + 1);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) focusInput(index - 1);
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((d, i) => (next[i] = d));
    setDigits(next);
    focusInput(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  const handleVerify = async () => {
    const code = digits.join("");
    if (code.length !== OTP_LENGTH) {
      toast.error(`Enter the full ${OTP_LENGTH}-digit code`);
      return;
    }
    if (!email) {
      toast.error("Missing email. Please sign up again.");
      return;
    }
    try {
      await verifyOTP(email, code);
      toast.success("Verified! Welcome to HandOnMe.");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Verification failed");
      setDigits(Array(OTP_LENGTH).fill(""));
      focusInput(0);
    }
  };

  const handleResend = async () => {
    if (!email) return toast.error("Missing email. Please sign up again.");
    if (resending) return;
    setResending(true);
    try {
      await resendOTP(email);
      setSeconds(300);
      toast.success("A new OTP has been sent.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not resend OTP");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-68px)] items-center justify-center bg-cream px-5">
      <div className="w-full max-w-[480px] rounded-[14px] border border-mint-dark bg-white p-10 text-center shadow-card md:p-14">
        <div className="mb-4 text-5xl">📱</div>
        <div className="font-display text-2xl font-extrabold text-dark">Verify Your Account</div>
        <div className="mb-7 mt-2 text-sm text-muted">
          Enter the {OTP_LENGTH}-digit code sent to{" "}
          <strong className="text-mid">{email || "your email"}</strong>
        </div>

        <div className="my-6 flex justify-center gap-2 sm:gap-3">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              inputMode="numeric"
              maxLength={1}
              aria-label={`Digit ${i + 1}`}
              className="font-display h-16 w-12 rounded-xl border-2 border-mint-dark text-center text-2xl font-bold text-forest focus:border-forest focus:shadow-[0_0_0_3px_rgba(27,107,58,0.1)] focus:outline-none sm:w-14"
            />
          ))}
        </div>

        <div className="my-4 h-1 overflow-hidden rounded bg-mint-dark">
          <div
            className="h-full rounded bg-forest transition-all duration-300"
            style={{ width: `${(filled / OTP_LENGTH) * 100}%` }}
          />
        </div>
        <div className="mb-6 text-xs text-muted">
          {seconds > 0 ? `Code expires in ${mmss}` : "Code expired — request a new one"}
        </div>

        <Button onClick={handleVerify} size="lg" className="w-full" isLoading={isLoading}>
          Verify &amp; Continue ✓
        </Button>

        <div className="mt-4 text-[13px] text-muted">
          Didn&apos;t receive it?{" "}
          <button
            onClick={handleResend}
            disabled={resending}
            className="inline-flex items-center gap-1.5 font-semibold text-forest hover:underline disabled:opacity-60"
          >
            {resending && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-forest border-t-transparent" />
            )}
            {resending ? "Sending…" : "Resend Code"}
          </button>
        </div>

        <div className="mt-5 rounded-[10px] bg-mint p-3 text-xs text-forest">
          ✅ After verification you&apos;ll receive a <strong>Verified</strong> badge on your profile
        </div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
      <VerifyContent />
    </Suspense>
  );
}
