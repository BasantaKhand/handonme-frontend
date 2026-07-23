"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { getBooks, deleteBook } from "@/lib/bookApi";
import { getDashboardStats, type DashboardStats } from "@/lib/dashboardApi";
import { useAuthStore } from "@/store/useAuthStore";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { getInitials, priceLabel, timeAgo } from "@/lib/utils";
import type { Book } from "@/types";

const conditionMeta: Record<string, string> = {
  "Like New": "Like New",
  Good: "Good condition",
  Fair: "Fair condition",
  Worn: "Worn",
};

export default function DashboardOverview() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);

  const currentId = user?._id || user?.id;

  const loadBooks = useCallback(async () => {
    if (!currentId) return;
    const { books } = await getBooks({ seller: currentId });
    setBooks(books);
  }, [currentId]);

  useEffect(() => {
    (async () => {
      try {
        const [statsRes] = await Promise.allSettled([
          getDashboardStats(),
          loadBooks(),
        ]);
        if (statsRes.status === "fulfilled") setStats(statsRes.value);
      } finally {
        setLoading(false);
      }
    })();
  }, [loadBooks]);

  const confirmDelete = async () => {
    if (!bookToDelete) return;
    const book = bookToDelete;
    setDeletingId(book._id);
    try {
      await deleteBook(book._id);
      toast.success("Listing deleted");
      setBookToDelete(null);
      await loadBooks();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete listing");
    } finally {
      setDeletingId(null);
    }
  };

  const statCards = [
    { num: stats?.totalExchanges ?? 0, label: "Total Exchanges" },
    { num: stats?.activeListings ?? 0, label: "Active Listings" },
    { num: `${(stats?.averageRating ?? 0).toFixed(1)}⭐`, label: "Average Rating" },
    { num: stats?.totalListings ?? 0, label: "Total Listings" },
  ];

  // Profile completion — drives the progress bar/percentage (goal-gradient).
  const hasStudentId =
    user?.verificationBadge === "Student" || user?.verificationBadge === "Trusted";
  const profileSteps = [
    { label: "Create account", done: true },
    { label: "Verify email", done: Boolean(user?.isVerified) },
    { label: "Upload student ID", done: hasStudentId },
    { label: "List your first book", done: (stats?.totalListings ?? 0) > 0 },
  ];
  const completedSteps = profileSteps.filter((s) => s.done).length;
  const completionPct = Math.round((completedSteps / profileSteps.length) * 100);
  const hasListings = (stats?.totalListings ?? 0) > 0;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-display text-2xl font-extrabold text-dark">
            Good to see you, {user?.name?.split(" ")[0] ?? "there"}! 👋
          </div>
          <p className="mt-1 text-sm text-muted">
            Here&apos;s what&apos;s happening with your books today.
          </p>
        </div>
        {/* Quick List — one-tap shortcut for returning sellers. */}
        {hasListings && (
          <Link
            href="/list"
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-forest-deep hover:shadow-card"
          >
            ⚡ Quick List
          </Link>
        )}
      </div>
      <div className="mb-7" />

      {stats && stats.totalSaved > 0 && (
        <div className="mb-6 rounded-[14px] bg-forest px-5 py-4 text-white">
          <span className="text-sm">You&apos;ve saved an estimated </span>
          <span className="font-display text-xl font-extrabold">
            Rs. {stats.totalSaved.toLocaleString()}
          </span>
          <span className="text-sm"> by exchanging books 🎉</span>
        </div>
      )}

      {/* Profile completion */}
      {completionPct < 100 && (
        <div className="mb-6 rounded-[14px] border border-mint-dark bg-white p-5 shadow-card [border-left:4px_solid_var(--forest)]">
          <div className="mb-2 flex items-center justify-between">
            <div className="font-bold text-dark">🚀 Complete Your Profile</div>
            <span className="font-display text-sm font-extrabold text-forest">
              {completionPct}% complete
            </span>
          </div>
          {/* Progress bar toward a complete profile (goal-gradient effect). */}
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-mint">
            <div
              className="h-full rounded-full bg-forest transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-[13px]">
            {profileSteps.map((step) => (
              <span
                key={step.label}
                className={step.done ? "text-forest" : "text-muted"}
              >
                {step.done ? "✅" : "⬜"} {step.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
            {loading ? (
              <div className="h-10 w-16 animate-pulse rounded bg-mint" />
            ) : (
              <div className="font-display text-4xl font-extrabold text-forest">{s.num}</div>
            )}
            <div className="mt-1 text-[13px] text-muted">{s.label}</div>
          </div>
        ))}
      </div>

      {/* My Listings */}
      <div id="my-listings" className="mb-6 scroll-mt-20 rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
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
                          onClick={() => setBookToDelete(b)}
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

      {/* Recent Messages */}
      <div className="rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
        <div className="font-display mb-4 text-lg font-bold text-dark">Recent Messages</div>
        {!stats || stats.recentMessages.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted">No conversations yet.</p>
        ) : (
          stats.recentMessages.map((m) => (
            <Link
              key={m.chatId}
              href="/chat"
              className="flex items-center gap-3 border-b border-mint-dark py-3 last:border-0"
            >
              <div className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-forest font-bold text-white">
                {getInitials(m.other?.name)}
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-dark">{m.other?.name ?? "Unknown"}</div>
                <div className="line-clamp-1 text-[13px] text-muted">
                  {m.preview || "Start the conversation"}
                </div>
              </div>
              <div className="text-xs text-muted">{timeAgo(m.lastMessageAt)}</div>
            </Link>
          ))
        )}
      </div>

      {/* Delete confirmation — user control & error prevention (undo before act). */}
      <Modal
        open={Boolean(bookToDelete)}
        onClose={() => (deletingId ? null : setBookToDelete(null))}
        title="Delete this listing?"
      >
        <p className="text-sm text-muted">
          Are you sure you want to delete{" "}
          <strong className="text-dark">{bookToDelete?.title}</strong>? This
          cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => setBookToDelete(null)}
            disabled={Boolean(deletingId)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={confirmDelete}
            isLoading={Boolean(deletingId)}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
