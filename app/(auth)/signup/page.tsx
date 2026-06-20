"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { signupSchema, type SignupInput } from "@/lib/validations";
import { useAuthStore } from "@/store/useAuthStore";
import Card, { CardBody } from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function SignupPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);

  const {
    register: field,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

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
    <Card>
      <CardBody>
        <h1 className="text-2xl font-bold text-dark">Create your account</h1>
        <p className="mt-1 text-sm text-muted">
          Join HandOnMe and start sharing books today.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Full name"
            placeholder="Jane Reader"
            error={errors.name?.message}
            {...field("name")}
          />
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...field("email")}
          />
          <Input
            label="Location (optional)"
            placeholder="Kathmandu"
            error={errors.location?.message}
            {...field("location")}
          />
          <Input
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            error={errors.password?.message}
            {...field("password")}
          />
          <Input
            label="Confirm password"
            type="password"
            placeholder="Re-enter your password"
            error={errors.confirmPassword?.message}
            {...field("confirmPassword")}
          />
          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-forest">
            Log in
          </Link>
        </p>
      </CardBody>
    </Card>
  );
}
