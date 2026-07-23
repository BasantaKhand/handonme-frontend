"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HelpCircle } from "lucide-react";

/**
 * A floating "?" button pinned to the bottom-right on every page, linking to
 * the Help/FAQ page. Hidden while already on /help.
 */
export default function HelpButton() {
  const pathname = usePathname();
  if (pathname === "/help") return null;

  return (
    <Link
      href="/help"
      aria-label="Help and FAQ"
      title="Need help? View FAQ"
      className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-forest text-white shadow-card-lg transition-all hover:-translate-y-0.5 hover:bg-forest-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
    >
      <HelpCircle size={24} />
    </Link>
  );
}
