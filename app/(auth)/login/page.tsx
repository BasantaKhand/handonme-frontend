"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { useAuthStore } from "@/store/useAuthStore";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const highlights = [
  { icon: "📚", title: "2,400+ Books", desc: "Textbooks, novels, and references near you" },
  { icon: "💸", title: "Save up to 70%", desc: "Buy second-hand or swap what you own" },
  { icon: "🤝", title: "Safe Exchanges", desc: "Verified members and public meetup spots" },
];

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginInput) => {
    try {
      const result = await login(values.email, values.password);
      if (result.needsVerification) {
        toast("Please verify your email to continue.");
        router.push(`/verify?email=${encodeURIComponent(result.email ?? values.email)}`);
        return;
      }
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-68px)] md:grid-cols-2">
      {/* Left brand panel */}
      <div className="hidden flex-col justify-center bg-gradient-to-br from-forest-deep to-forest p-14 md:flex">
        <div className="font-display text-3xl font-extrabold text-white">📚 HandOnMe</div>
        <div className="mb-12 mt-1 text-[15px] text-white/70">Welcome back to Nepal&apos;s book exchange</div>
        {highlights.map((h) => (
          <div key={h.title} className="mb-5 flex gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white/15 text-lg">
              {h.icon}
            </div>
            <div>
              <div className="mb-0.5 font-semibold text-white">{h.title}</div>
              <div className="text-[13px] text-white/60">{h.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Right form */}
      <div className="flex flex-col justify-center bg-cream p-8 md:p-14">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="font-display text-[28px] font-extrabold text-dark">Welcome Back</div>
          <div className="mb-7 mt-1 text-sm text-muted">Log in to manage your listings and messages</div>

          <button
            type="button"
            onClick={() => toast("Social sign-in coming soon")}
            className="mb-3 flex w-full items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-mint-dark bg-white py-3.5 text-sm font-semibold transition-colors hover:border-forest hover:bg-mint"
          >
            🇬 Continue with Google
          </button>

          <div className="my-5 flex items-center gap-4 text-[13px] text-muted before:h-px before:flex-1 before:bg-mint-dark after:h-px after:flex-1 after:bg-mint-dark">
            or log in with email
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Email Address" type="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
            <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register("password")} />
            <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
              {isSubmitting ? "Logging in…" : "Log In →"}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm text-muted">
            New here?{" "}
            <Link href="/signup" className="font-semibold text-forest">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
