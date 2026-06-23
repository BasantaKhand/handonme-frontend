import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "green"
  | "warn"
  | "red"
  | "blue"
  | "verified"
  | "neutral"
  | "outline";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variants: Record<BadgeVariant, string> = {
  green: "bg-mint text-forest",
  warn: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-800",
  blue: "bg-blue-50 text-blue-700",
  verified: "bg-forest text-white",
  neutral: "bg-slate-100 text-muted",
  outline: "border border-mint-dark text-mid bg-white",
};

export default function Badge({
  className,
  variant = "green",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
