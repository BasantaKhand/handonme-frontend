"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { signupSchema, type SignupInput } from "@/lib/validations";
import { useAuthStore } from "@/store/useAuthStore";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const features = [
  { icon: "🔍", title: "Smart Book Discovery", desc: "Find books by subject, condition, and distance" },
  { icon: "✅", title: "Verified Community", desc: "Every user verified for safe exchanges" },
  { icon: "💬", title: "In-App Messaging", desc: "Chat and schedule meetups without WhatsApp" },
  { icon: "🤝", title: "Safe Meetups", desc: "Verified public spots suggested for every exchange" },
];

const cities = ["Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur"];

export default function SignupPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);

  const {
    register: field,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  // Error prevention: keep the submit button disabled until every required
  // field has a value, so users can't submit an obviously incomplete form.
  const values = watch();
  const allFieldsFilled = Boolean(
    values.name?.trim() &&
      values.email?.trim() &&
      values.location?.trim() &&
      values.password &&
      values.confirmPassword
  );

  const onSubmit = async (values: SignupInput) => {
    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
        location: values.location,
      });
      toast.success("Account created! Check your email for the OTP.");
      router.push(`/verify?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign up failed");
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-68px)] md:grid-cols-2">
      {/* Left brand panel */}
      <div className="hidden flex-col justify-center bg-gradient-to-br from-forest-deep to-forest p-14 md:flex">
        <div className="font-display text-3xl font-extrabold text-white">📚 HandOnMe</div>
        <div className="mb-12 mt-1 text-[15px] text-white/70">Nepal&apos;s Local Book Exchange</div>
        {features.map((f) => (
          <div key={f.title} className="mb-5 flex gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white/15 text-lg">
              {f.icon}
            </div>
            <div>
              <div className="mb-0.5 font-semibold text-white">{f.title}</div>
              <div className="text-[13px] text-white/60">{f.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Right form */}
      <div className="flex flex-col justify-center bg-cream p-8 md:p-14">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="font-display text-[28px] font-extrabold text-dark">Create Account</div>
          <div className="mb-7 mt-1 text-sm text-muted">Join 1,800+ students saving on books</div>

          <button
            type="button"
            onClick={() => toast("Social sign-in coming soon")}
            className="mb-3 flex w-full items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-mint-dark bg-white py-3.5 text-sm font-semibold transition-colors hover:border-forest hover:bg-mint"
          >
            🇬 Continue with Google
          </button>

          <div className="my-5 flex items-center gap-4 text-[13px] text-muted before:h-px before:flex-1 before:bg-mint-dark after:h-px after:flex-1 after:bg-mint-dark">
            or sign up with email
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" placeholder="Basanta Thakuri" error={errors.name?.message} {...field("name")} />
            <Input label="Email Address" type="email" placeholder="basanta@example.com" error={errors.email?.message} {...field("email")} />
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-mid">Location</label>
              {/* Free text + suggestions: users can type any location or pick one. */}
              <input
                list="location-options"
                placeholder="Type or pick your city / area"
                className="w-full rounded-[10px] border-[1.5px] border-mint-dark bg-white px-4 py-3 text-sm text-dark placeholder:text-muted focus:border-forest focus:outline-none"
                {...field("location")}
              />
              <datalist id="location-options">
                {cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <Input label="Password" type="password" placeholder="At least 6 characters" error={errors.password?.message} {...field("password")} />
            <Input label="Confirm Password" type="password" placeholder="Re-enter your password" error={errors.confirmPassword?.message} {...field("confirmPassword")} />
            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={isSubmitting}
              disabled={!allFieldsFilled}
            >
              {isSubmitting ? "Creating account…" : "Create Account →"}
            </Button>
            <Link
              href="/"
              className="block w-full rounded-full border-2 border-mint-dark py-3 text-center text-sm font-semibold text-mid transition-colors hover:border-forest hover:text-forest"
            >
              Cancel
            </Link>
          </form>

          <div className="mt-5 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-forest">Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
