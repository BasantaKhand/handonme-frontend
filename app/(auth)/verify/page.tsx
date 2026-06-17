"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { MailCheck } from "lucide-react";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState<string[]>(["", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...code];
    next[index] = value;
    setCode(next);
    if (value && index < 3) inputs.current[index + 1]?.focus();
  };

  const handleVerify = () => {
    if (code.some((c) => c === "")) {
      toast.error("Enter the full 4-digit code");
      return;
    }
    // Placeholder: backend email verification endpoint can be wired here.
    toast.success("Email verified!");
    router.push("/dashboard");
  };

  return (
    <Card>
      <CardBody className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-forest">
          <MailCheck size={26} />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-dark">Verify your email</h1>
        <p className="mt-1 text-sm text-muted">
          We sent a 4-digit code to your inbox. Enter it below to confirm.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          {code.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              inputMode="numeric"
              maxLength={1}
              className="h-14 w-12 rounded-xl border border-mint-dark text-center text-xl font-bold text-dark focus:outline-none focus:ring-2 focus:ring-forest/40"
            />
          ))}
        </div>

        <Button onClick={handleVerify} className="mt-6 w-full">
          Verify email
        </Button>

        <button
          onClick={() => toast.success("Code resent")}
          className="mt-4 text-sm font-medium text-forest hover:underline"
        >
          Resend code
        </button>
      </CardBody>
    </Card>
  );
}
