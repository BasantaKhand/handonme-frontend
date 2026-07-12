"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { connect, joinUser } from "@/lib/socket";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  type AppNotification,
} from "@/lib/notificationApi";
import { timeAgo } from "@/lib/utils";

const ICON: Record<string, string> = {
  new_message: "💬",
  meetup_proposed: "📅",
  meetup_confirmed: "✅",
  exchange_complete: "🎉",
  new_review: "⭐",
};

export default function NotificationDropdown() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const userId = user?._id || user?.id;

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);

  // Initial load + realtime updates via the personal socket room.
  useEffect(() => {
    if (!userId) return;
    getNotifications()
      .then((res) => {
        setItems(res.notifications);
        setUnread(res.unreadCount);
      })
      .catch(() => {});

    const socket = connect();
    joinUser(userId);
    const onNotification = (n: AppNotification) => {
      setItems((prev) => [n, ...prev]);
      setUnread((c) => c + 1);
    };
    socket.on("notification", onNotification);
    return () => {
      socket.off("notification", onNotification);
    };
  }, [userId]);

  // Close on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const openNotification = async (n: AppNotification) => {
    setOpen(false);
    if (!n.read) {
      setItems((prev) =>
        prev.map((x) => (x._id === n._id ? { ...x, read: true } : x))
      );
      setUnread((c) => Math.max(0, c - 1));
      markAsRead(n._id).catch(() => {});
    }
    if (n.link) router.push(n.link);
  };

  const readAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, read: true })));
    setUnread(0);
    markAllAsRead().catch(() => {});
  };

  if (!userId) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-mid hover:bg-mint hover:text-forest"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-forest px-1 text-[9px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-mint-dark bg-white shadow-card-lg">
          <div className="flex items-center justify-between border-b border-mint-dark px-4 py-3">
            <span className="text-sm font-semibold text-dark">Notifications</span>
            {unread > 0 && (
              <button onClick={readAll} className="text-xs font-semibold text-forest hover:underline">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[360px] overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted">
                No notifications yet.
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n._id}
                  onClick={() => openNotification(n)}
                  className={
                    "flex w-full items-start gap-3 border-b border-mint-dark px-4 py-3 text-left last:border-0 hover:bg-mint/50 " +
                    (n.read ? "" : "bg-mint/30")
                  }
                >
                  <span className="text-lg">{ICON[n.type] ?? "🔔"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-dark">
                      {n.title}
                    </span>
                    {n.message && (
                      <span className="block truncate text-xs text-muted">
                        {n.message}
                      </span>
                    )}
                    <span className="block text-[11px] text-muted">
                      {timeAgo(n.createdAt)}
                    </span>
                  </span>
                  {!n.read && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-forest" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
