import { formatDistanceToNow, format } from "date-fns";

/** Join class names, dropping falsy values. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Resolve a possibly-relative photo path to an absolute URL. */
export function resolveImageUrl(path?: string): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const base = (
    process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000"
  ).replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}

/** Format a price for display, handling free listings. */
export function formatPrice(price: number, exchangeType?: string): string {
  if (exchangeType === "Free" || price === 0) return "Free";
  return `Rs. ${price.toLocaleString()}`;
}

/** Relative time such as "3 hours ago". */
export function timeAgo(date?: string | Date): string {
  if (!date) return "";
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return "";
  }
}

/** Human readable date such as "Jul 7, 2026". */
export function formatDate(date?: string | Date): string {
  if (!date) return "";
  try {
    return format(new Date(date), "MMM d, yyyy");
  } catch {
    return "";
  }
}

/** Initials for avatar fallbacks. */
export function getInitials(name?: string): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}
