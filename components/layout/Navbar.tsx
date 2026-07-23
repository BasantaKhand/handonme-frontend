"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Plus, Menu, X, LogOut, LayoutDashboard, MessageSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { cn, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useChatStore } from "@/store/useChatStore";
import { joinChat } from "@/lib/socket";
import NotificationDropdown from "@/components/layout/NotificationDropdown";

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
  const { unreadCount, chats, fetchChats, fetchUnread, connectSocket } =
    useChatStore();

  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Profile is "incomplete" until the user verifies their email and student ID.
  // Drives a subtle attention dot on the Dashboard nav item (Zeigarnik effect).
  const profileIncomplete =
    isAuthenticated &&
    !!user &&
    (!user.isVerified ||
      (user.verificationBadge !== "Student" &&
        user.verificationBadge !== "Trusted"));

  useEffect(() => {
    if (!initialized) loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On login: open the shared socket and load chats so the unread badge and
  // realtime notifications work app-wide.
  useEffect(() => {
    if (!isAuthenticated) return;
    connectSocket();
    fetchChats();
    fetchUnread();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Refresh the unread badge whenever the route changes (e.g. after reading a
  // chat, which marks messages read on the server).
  useEffect(() => {
    if (isAuthenticated) fetchUnread();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Join every chat room so incoming messages bump the unread badge anywhere.
  useEffect(() => {
    if (!isAuthenticated) return;
    chats.forEach((c) => joinChat(c._id));
  }, [isAuthenticated, chats]);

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
    if (loggingOut) return;
    setLoggingOut(true);
    setMenuOpen(false);
    setOpen(false);
    // Brief overlay so the sign-out action has visible feedback.
    setTimeout(() => {
      logout();
      toast.success("Logged out");
      router.push("/");
      setLoggingOut(false);
    }, 500);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-mint-dark bg-cream/90 backdrop-blur-md">
      {loggingOut && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-dark/40 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-card-lg">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-forest border-t-transparent" />
            <span className="text-sm font-semibold text-dark">Logging out…</span>
          </div>
        </div>
      )}
      <nav className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between px-5 md:px-12">
        {/* Logo */}
        <Link
          href="/"
          className="font-display flex items-center gap-2 text-[22px] font-bold text-forest"
        >
          <span aria-hidden>📚</span>
          <span>HandOnMe</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            const showBadge =
              link.href === "/chat" && isAuthenticated && unreadCount > 0;
            const showDot = link.href === "/dashboard" && profileIncomplete;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "relative border-b-2 py-2 text-sm font-medium transition-colors",
                    active
                      ? "border-forest text-forest"
                      : "border-transparent text-mid hover:text-forest"
                  )}
                >
                  {link.label}
                  {showBadge && (
                    <span className="absolute -right-4 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-forest px-1.5 text-[10px] font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                  {showDot && (
                    <span
                      title="Complete your profile"
                      className="absolute -right-2.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-cream"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right side actions */}
        <div className="flex items-center gap-4">
          {isAuthenticated && user ? (
            <>
              <NotificationDropdown />

              <Link
                href="/list"
                className="hidden items-center gap-1.5 rounded-full bg-forest px-[18px] py-[9px] text-[13px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-forest-deep hover:shadow-card md:inline-flex"
              >
                <Plus size={15} />
                List a Book
              </Link>

              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-sm font-bold text-white"
                >
                  {getInitials(user.name)}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-mint-dark bg-white shadow-card-lg">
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
                      className="flex w-full items-center gap-2 border-t border-mint-dark px-4 py-2.5 text-left text-sm text-warn hover:bg-red-50"
                    >
                      <LogOut size={16} /> Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-3 md:flex">
              <Link
                href="/login"
                className="text-sm font-medium text-mid hover:text-forest"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-forest px-[18px] py-[9px] text-[13px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-forest-deep hover:shadow-card"
              >
                Get Started
              </Link>
            </div>
          )}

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
        <div className="border-t border-mint-dark bg-cream px-5 py-2 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium",
                isActive(link.href)
                  ? "bg-mint text-forest"
                  : "text-mid hover:bg-mint"
              )}
            >
              <span>{link.label}</span>
              {link.href === "/chat" && isAuthenticated && unreadCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-forest px-1.5 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          ))}
          {isAuthenticated && user ? (
            <button
              onClick={handleLogout}
              className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-warn hover:bg-red-50"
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
