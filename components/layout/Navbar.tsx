"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Plus, Menu, X, LogOut, LayoutDashboard, MessageSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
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
  const router = useRouter();
  const { user, isAuthenticated, initialized, loadUser, logout } =
    useAuthStore();

  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Hydrate the session once on first mount.
  useEffect(() => {
    if (!initialized) loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close the account dropdown when clicking outside.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setOpen(false);
    toast.success("Logged out");
    router.push("/");
  };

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
          {isAuthenticated && user ? (
            <>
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

              {/* Account dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-light text-sm font-semibold text-white"
                >
                  {getInitials(user.name)}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-mint-dark bg-white shadow-lg">
                    <div className="border-b border-mint-dark px-4 py-3">
                      <p className="truncate text-sm font-semibold text-dark">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-mid hover:bg-mint"
                    >
                      <LayoutDashboard size={16} /> Dashboard
                    </Link>
                    <Link
                      href="/chat"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-mid hover:bg-mint"
                    >
                      <MessageSquare size={16} /> Messages
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 border-t border-mint-dark px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} /> Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white hover:bg-forest-deep md:inline-flex"
            >
              Log in
            </Link>
          )}

          {/* Mobile toggle */}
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
          {isAuthenticated && user ? (
            <button
              onClick={handleLogout}
              className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut size={16} /> Log out
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-1 block rounded-lg bg-forest px-3 py-2 text-sm font-semibold text-white"
            >
              Log in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
