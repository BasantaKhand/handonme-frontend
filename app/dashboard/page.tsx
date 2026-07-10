"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api, { getToken } from "@/lib/api";
import { getBooks, deleteBook } from "@/lib/bookApi";
import { getUserReviews } from "@/lib/reviewApi";
import { useAuthStore } from "@/store/useAuthStore";
import Badge from "@/components/ui/Badge";
import { getInitials, priceLabel, timeAgo, formatDate } from "@/lib/utils";
import type { Book, Chat, Review, User } from "@/types";

const sidebarItems = [
  { icon: "📊", label: "Overview", href: "/dashboard", active: true },
  { icon: "📚", label: "My Listings", href: "/list" },
  { icon: "🤝", label: "Exchange History", href: "/dashboard#exchange-history" },
  { icon: "💬", label: "Messages", href: "/chat" },
  { icon: "❤️", label: "Wishlist", href: "/dashboard" },
  { icon: "✅", label: "Verification", href: "/dashboard" },
  { icon: "📍", label: "Safe Spots", href: "/dashboard" },
  { icon: "⚙️", label: "Settings", href: "/dashboard" },
];

const conditionMeta: Record<string, string> = {
  "Like New": "Like New",
  Good: "Good condition",
  Fair: "Fair condition",
  Worn: "Worn",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, getMe } = useAuthStore();
  const [books, setBooks] = useState<Book[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    getMe().catch(() => router.replace("/login"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentId = user?._id || user?.id;
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Load the current user's listings (reused after a delete to refresh).
  const loadBooks = useCallback(async () => {
    if (!currentId) return;
    const { books } = await getBooks({ seller: currentId });
    setBooks(books);
  }, [currentId]);

  useEffect(() => {
    if (!currentId) return;
    (async () => {
      try {
        const [, chatsRes, reviewsRes] = await Promise.allSettled([
          loadBooks(),
          api.get<{ data: Chat[] }>("/chats"),
          getUserReviews(currentId),
        ]);
        if (chatsRes.status === "fulfilled") setChats(chatsRes.value.data.data ?? []);
        if (reviewsRes.status === "fulfilled") setReviews(reviewsRes.value ?? []);
      } finally {
        setLoading(false);
      }
    })();
  }, [currentId, loadBooks]);

  // Delete a listing after confirmation, then refresh the table.
  const handleDelete = async (book: Book) => {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    setDeletingId(book._id);
    try {
      await deleteBook(book._id);
      toast.success("Listing deleted");
      await loadBooks();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete listing");
    } finally {
      setDeletingId(null);
    }
  };

  const stats = useMemo(
    () => [
      { num: user?.totalExchanges ?? 0, label: "Total Exchanges" },
      { num: books.filter((b) => b.status === "Available").length, label: "Active Listings" },
      { num: `${user?.rating?.toFixed(1) ?? "0.0"}⭐`, label: "Average Rating" },
      { num: books.length, label: "Total Listings" },
    ],
    [user, books]
  );

  return (
    <div className="grid min-h-[calc(100vh-68px)] md:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="border-r border-mint-dark bg-white px-5 py-7">
        <div className="mb-5 border-b border-mint-dark pb-6 text-center">
          <div className="mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-forest text-[28px] font-bold text-white">
            {getInitials(user?.name)}
          </div>
          <div className="font-display text-base font-bold text-dark">
            {user?.name ?? "Your account"}
          </div>
          {user?.verificationBadge && user.verificationBadge !== "None" ? (
            <div className="mt-1.5">
              <Badge variant="verified">✓ {user.verificationBadge} Verified</Badge>
            </div>
          ) : (
            <div className="mt-1.5">
              <Badge variant="outline">Unverified</Badge>
            </div>
          )}
          {user?.createdAt && (
            <div className="mt-2 text-xs text-muted">
              Member since {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
            </div>
          )}
        </div>
        <nav className="space-y-0.5">
          {sidebarItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={
                item.active
                  ? "flex items-center gap-2.5 rounded-[10px] bg-forest px-4 py-2.5 text-sm font-medium text-white"
                  : "flex items-center gap-2.5 rounded-[10px] px-4 py-2.5 text-sm font-medium text-mid transition-colors hover:bg-mint hover:text-forest"
              }
            >
              <span>{item.icon}</span> {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="bg-cream p-6 md:p-9">
        <div className="font-display text-2xl font-extrabold text-dark">
          Good to see you, {user?.name?.split(" ")[0] ?? "there"}! 👋
        </div>
        <p className="mb-7 mt-1 text-sm text-muted">
          Here&apos;s what&apos;s happening with your books today.
        </p>

        {/* Profile completion */}
        <div className="mb-6 rounded-[14px] border border-mint-dark bg-white p-5 shadow-card [border-left:4px_solid_var(--forest)]">
          <div className="mb-2.5 font-bold text-dark">🚀 Complete Your Profile</div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-[13px]">
            <span className="text-forest">✅ Create account</span>
            <span className={user?.isVerified ? "text-forest" : "text-muted"}>
              {user?.isVerified ? "✅" : "⬜"} Verify email
            </span>
            <span className="text-muted">⬜ Upload student ID</span>
            <span className={books.length ? "text-forest" : "text-muted"}>
              {books.length ? "✅" : "⬜"} List your first book
            </span>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
              <div className="font-display text-4xl font-extrabold text-forest">{s.num}</div>
              <div className="mt-1 text-[13px] text-muted">{s.label}</div>
            </div>
          ))}
        </div>

        {/* My Listings */}
        <div className="mb-6 rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <div className="font-display text-lg font-bold text-dark">My Listings</div>
            <Link
              href="/list"
              className="rounded-full border-2 border-forest px-[18px] py-[9px] text-[13px] font-semibold text-forest hover:bg-mint"
            >
              + Add New
            </Link>
          </div>

          {loading ? (
            <div className="h-24 animate-pulse rounded-lg bg-mint/50" />
          ) : books.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              You haven&apos;t listed any books yet.{" "}
              <Link href="/list" className="font-semibold text-forest">List one now →</Link>
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {["Book", "Price", "Type", "Status", "Views", "Action"].map((h) => (
                      <th key={h} className="border-b-2 border-mint-dark px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-muted">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {books.map((b) => (
                    <tr key={b._id}>
                      <td className="border-b border-mint-dark px-4 py-3.5">
                        <div className="font-semibold text-dark">{b.title}</div>
                        <div className="text-xs text-muted">{conditionMeta[b.condition] ?? b.condition}</div>
                      </td>
                      <td className="border-b border-mint-dark px-4 py-3.5 text-sm">
                        {priceLabel(b.price, b.exchangeType)}
                      </td>
                      <td className="border-b border-mint-dark px-4 py-3.5">
                        <Badge variant={b.exchangeType === "Free" ? "green" : b.exchangeType === "Cash" ? "blue" : "warn"}>
                          {b.exchangeType === "Both" ? "Cash+Swap" : b.exchangeType}
                        </Badge>
                      </td>
                      <td className="border-b border-mint-dark px-4 py-3.5">
                        <Badge variant={b.status === "Available" ? "green" : b.status === "Reserved" ? "warn" : "neutral"}>
                          {b.status}
                        </Badge>
                      </td>
                      <td className="border-b border-mint-dark px-4 py-3.5 text-sm text-mid">{b.views ?? 0}</td>
                      <td className="border-b border-mint-dark px-4 py-3.5">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/book/${b._id}`}
                            className="rounded-full border-2 border-forest px-3.5 py-1.5 text-xs font-semibold text-forest hover:bg-mint"
                          >
                            View
                          </Link>
                          <Link
                            href={`/list?edit=${b._id}`}
                            className="rounded-full border-2 border-mint-dark px-3.5 py-1.5 text-xs font-semibold text-mid hover:border-forest hover:text-forest"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(b)}
                            disabled={deletingId === b._id}
                            className="rounded-full border-2 border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === b._id ? "Deleting…" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Exchange History (reviews received from completed exchanges) */}
        <div id="exchange-history" className="mb-6 rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
          <div className="font-display mb-4 text-lg font-bold text-dark">Exchange History</div>
          {reviews.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">
              No completed exchanges yet. Your reviews will show up here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {["From", "Rating", "Comment", "Date"].map((h) => (
                      <th key={h} className="border-b-2 border-mint-dark px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-muted">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((r) => {
                    const reviewer =
                      typeof r.reviewer === "object" ? (r.reviewer as User) : null;
                    return (
                      <tr key={r._id}>
                        <td className="border-b border-mint-dark px-4 py-3.5 text-sm font-semibold text-dark">
                          {reviewer?.name ?? "User"}
                        </td>
                        <td className="border-b border-mint-dark px-4 py-3.5 text-sm text-gold">
                          {"★".repeat(r.rating)}
                          <span className="text-mint-dark">{"★".repeat(5 - r.rating)}</span>
                        </td>
                        <td className="border-b border-mint-dark px-4 py-3.5 text-sm text-muted">
                          {r.comment || "—"}
                        </td>
                        <td className="border-b border-mint-dark px-4 py-3.5 text-xs text-muted">
                          {formatDate(r.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Messages */}
        <div className="rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
          <div className="font-display mb-4 text-lg font-bold text-dark">Recent Messages</div>
          {chats.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">No conversations yet.</p>
          ) : (
            chats.slice(0, 3).map((chat) => {
              const other = chat.participants?.find((p) => (p._id ?? "") !== currentId) || chat.participants?.[0];
              const preview =
                typeof chat.lastMessage === "string" ? chat.lastMessage : "";
              return (
                <Link
                  key={chat._id}
                  href="/chat"
                  className="flex items-center gap-3 border-b border-mint-dark py-3 last:border-0"
                >
                  <div className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-forest font-bold text-white">
                    {getInitials(other?.name)}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-dark">{other?.name ?? "Unknown"}</div>
                    <div className="line-clamp-1 text-[13px] text-muted">
                      {preview || "Start the conversation"}
                    </div>
                  </div>
                  <div className="text-xs text-muted">{timeAgo(chat.lastMessageAt ?? chat.updatedAt)}</div>
                </Link>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
