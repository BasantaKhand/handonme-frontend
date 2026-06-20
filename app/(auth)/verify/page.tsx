"use client";

import { Suspense, useRef, useState, type KeyboardEvent, type ClipboardEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { MailCheck } from "lucide-react";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/store/useAuthStore";

const OTP_LENGTH = 6;

function VerifyContent() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") || "";

  const { verifyOTP, resendOTP, isLoading } = useAuthStore();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const focusInput = (index: number) => inputs.current[index]?.focus();

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < OTP_LENGTH - 1) focusInput(index + 1);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      focusInput(index - 1);
    }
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
      toast.success("Email verified! Welcome to HandOnMe.");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Verification failed");
      setDigits(Array(OTP_LENGTH).fill(""));
      focusInput(0);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error("Missing email. Please sign up again.");
      return;
    }
    try {
      await resendOTP(email);
      toast.success("A new OTP has been sent.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not resend OTP");
    }
  };

  return (
    <Card>
      <CardBody className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-forest">
          <MailCheck size={26} />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-dark">Verify your email</h1>
        <p className="mt-1 text-sm text-muted">
          We sent a {OTP_LENGTH}-digit code to{" "}
          <span className="font-medium text-mid">{email || "your email"}</span>.
        </p>

        <div className="mt-6 flex justify-center gap-2 sm:gap-3">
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
              className="h-14 w-11 rounded-xl border border-mint-dark text-center text-xl font-bold text-dark focus:outline-none focus:ring-2 focus:ring-forest/40 sm:w-12"
            />
          ))}
        </div>

        <Button
          onClick={handleVerify}
          className="mt-6 w-full"
          isLoading={isLoading}
        >
          Verify email
        </Button>

        <p className="mt-4 text-sm text-muted">
          Didn&apos;t get the code?{" "}
          <button
            onClick={handleResend}
            className="font-semibold text-forest hover:underline"
          >
            Resend OTP
          </button>
        </p>
      </CardBody>
    </Card>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-muted">Loading…</div>}
    >
      <VerifyContent />
    </Suspense>
  );
}
