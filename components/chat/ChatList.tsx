"use client";

import { cn, getInitials, timeAgo } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { Chat, Message, User } from "@/types";

// lastMessage is a preview string on new data, or a populated Message on old.
function previewText(chat: Chat): string {
  if (typeof chat.lastMessage === "string") return chat.lastMessage;
  if (chat.lastMessage && typeof chat.lastMessage === "object") {
    return (chat.lastMessage as Message).content;
  }
  return "";
}

interface ChatListProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelect: (chatId: string) => void;
}

function otherParticipant(chat: Chat, currentUserId?: string): User | undefined {
  return (
    chat.participants?.find((p) => p._id !== currentUserId) ||
    chat.participants?.[0]
  );
}

export default function ChatList({
  chats,
  activeChatId,
  onSelect,
}: ChatListProps) {
  const user = useAuthStore((s) => s.user);
  const currentId = user?._id || user?.id;

  if (!chats.length) {
    return (
      <div className="p-6 text-center text-sm text-muted">
        No conversations yet.
      </div>
    );
  }

  // Newest activity first; a brand-new chat (no lastMessageAt) falls back to
  // its updated/created time so it appears at the top, not the bottom.
  const activityTime = (c: Chat) =>
    new Date(c.lastMessageAt || c.updatedAt || c.createdAt || 0).getTime();
  const sorted = [...chats].sort((a, b) => activityTime(b) - activityTime(a));

  return (
    <ul className="divide-y divide-mint-dark">
      {sorted.map((chat) => {
        const partner = otherParticipant(chat, currentId);
        const preview = previewText(chat);
        const active = chat._id === activeChatId;

        return (
          <li key={chat._id}>
            <button
              onClick={() => onSelect(chat._id)}
              className={cn(
                "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                active ? "bg-mint" : "hover:bg-mint/60"
              )}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-light text-sm font-semibold text-white">
                {getInitials(partner?.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between">
                  <span className="truncate font-medium text-dark">
                    {partner?.name || "Unknown"}
                  </span>
                  <span className="ml-2 shrink-0 text-[11px] text-muted">
                    {timeAgo(chat.lastMessageAt || chat.updatedAt)}
                  </span>
                </span>
                <span className="block truncate text-xs text-muted">
                  {preview || "Start the conversation"}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
