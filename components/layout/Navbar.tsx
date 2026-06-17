"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Plus, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Browse Books" },
  { href: "/list", label: "List a Book" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/chat", label: "Messages" },
];

export default function Navbar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-mint-dark bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-forest-deep">
          <span aria-hidden>📚</span>
          <span>HandOnMe</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-mint text-forest-deep"
                      : "text-mid hover:bg-mint hover:text-forest-deep"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          <button
            aria-label="Notifications"
            className="relative hidden rounded-full p-2 text-mid hover:bg-mint hover:text-forest-deep md:inline-flex"
          >
            <Bell size={20} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-forest-light" />
          </button>

          <Link
            href="/list"
            className="hidden items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-forest-deep md:inline-flex"
          >
            <Plus size={16} />
            List a Book
          </Link>

          <Link
            href={user ? "/dashboard" : "/login"}
            aria-label="Account"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-light text-sm font-semibold text-white"
          >
            {user ? getInitials(user.name) : "?"}
          </Link>

          <button
            aria-label="Toggle menu"
            className="rounded-full p-2 text-mid hover:bg-mint md:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-mint-dark bg-cream px-4 py-2 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-mid hover:bg-mint"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
