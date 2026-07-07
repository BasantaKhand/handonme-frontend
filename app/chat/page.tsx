"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { getToken } from "@/lib/api";
import { leaveChat } from "@/lib/socket";
import { useAuthStore } from "@/store/useAuthStore";
import { useChatStore } from "@/store/useChatStore";
import ChatList from "@/components/chat/ChatList";
import ChatWindow from "@/components/chat/ChatWindow";
import ChatInput from "@/components/chat/ChatInput";
import ChatPanel from "@/components/chat/ChatPanel";
import { getInitials } from "@/lib/utils";
import type { User } from "@/types";

function ChatContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, initialized, loadUser } = useAuthStore();
  const {
    chats,
    activeChat,
    activeChatId,
    messages,
    typingUser,
    fetchChats,
    openChat,
    startChat,
    sendMessage,
    connectSocket,
    clearUnread,
  } = useChatStore();

  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const activeRef = useRef<string | null>(null);
  activeRef.current = activeChatId;

  const currentId = user?._id || user?.id;

  // Auth guard, socket connection, and initial data — once on mount.
  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    if (!initialized) loadUser();
    connectSocket();
    fetchChats();
    clearUnread();
    // Leave the active room on unmount (socket stays alive for global unread).
    return () => {
      if (activeRef.current) leaveChat(activeRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle deep links: ?chat=<id> or ?bookId=&sellerId=(&intent=swap).
  useEffect(() => {
    const chatParam = params.get("chat");
    const bookId = params.get("bookId");
    const sellerId = params.get("sellerId");
    const intent = params.get("intent");
    if (!chatParam && !(bookId && sellerId)) return;

    (async () => {
      let id = chatParam;
      if (!id && bookId && sellerId) {
        const chat = await startChat(bookId, sellerId);
        id = chat?._id ?? null;
      }
      if (id) {
        await openChat(id);
        if (intent === "swap") {
          await sendMessage(id, "Hi! I'd like to propose a swap for this book. 🔄");
        }
      }
      // Clean the URL so a refresh doesn't re-trigger this.
      router.replace("/chat");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const partner =
    activeChat?.participants?.find(
      (p: User) => (p._id ?? "") !== currentId
    ) || activeChat?.participants?.[0];

  const handleComplete = () => {
    if (!activeChatId) return;
    setCompletedIds((prev) => new Set(prev).add(activeChatId));
    toast.success("Exchange marked as complete 🎉");
  };

  const panelChat =
    activeChat && completedIds.has(activeChat._id)
      ? { ...activeChat, status: "completed" as const }
      : activeChat;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold text-dark">Messages</h1>

      <div className="grid h-[72vh] grid-cols-1 overflow-hidden rounded-2xl border border-mint-dark bg-white md:grid-cols-[320px_1fr] lg:grid-cols-[320px_1fr_300px]">
        {/* Conversation list */}
        <aside className="hidden border-r border-mint-dark md:block md:overflow-y-auto">
          <ChatList chats={chats} activeChatId={activeChatId} onSelect={openChat} />
        </aside>

        {/* Active conversation */}
        <section className="flex min-w-0 flex-col">
          {activeChatId ? (
            <>
              <header className="flex items-center gap-3 border-b border-mint-dark px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-light text-xs font-semibold text-white">
                  {getInitials(partner?.name)}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-dark">
                    {partner?.name || "Conversation"}
                  </div>
                  {typingUser ? (
                    <div className="text-[11px] italic text-forest">typing…</div>
                  ) : (
                    partner?.isVerified && (
                      <div className="text-[11px] text-muted">✓ Verified</div>
                    )
                  )}
                </div>
              </header>

              <ChatWindow
                messages={messages}
                currentUserId={currentId}
                typingUser={typingUser}
              />

              <ChatInput chatId={activeChatId} userName={user?.name || "Someone"} />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted">
              Select a conversation to start chatting.
            </div>
          )}
        </section>

        {/* Book / meetup panel */}
        <ChatPanel chat={panelChat} messages={messages} onComplete={handleComplete} />
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-muted">Loading…</div>}
    >
      <ChatContent />
    </Suspense>
  );
}
