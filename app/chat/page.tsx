"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { io, type Socket } from "socket.io-client";
import { Send } from "lucide-react";
import { getToken } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useChatStore } from "@/store/useChatStore";
import ChatList from "@/components/chat/ChatList";
import ChatBubble from "@/components/chat/ChatBubble";
import type { Message, User } from "@/types";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

export default function ChatPage() {
  const router = useRouter();
  const { user, initialized, loadUser } = useAuthStore();
  const {
    chats,
    activeChatId,
    messages,
    fetchChats,
    selectChat,
    sendMessage,
    addMessage,
  } = useChatStore();

  const [draft, setDraft] = useState("");
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const currentId = user?._id || user?.id;

  // Auth guard + initial data.
  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    if (!initialized) loadUser();
    fetchChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Connect the socket once.
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;
    socket.on("newMessage", (message: Message) => addMessage(message));
    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Join the active chat room.
  useEffect(() => {
    if (activeChatId && socketRef.current) {
      socketRef.current.emit("joinChat", activeChatId);
    }
  }, [activeChatId]);

  // Auto-scroll to the newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const content = draft.trim();
    if (!content || !activeChatId) return;
    setDraft("");
    const message = await sendMessage(activeChatId, content);
    if (message && socketRef.current) {
      socketRef.current.emit("sendMessage", { chatId: activeChatId, message });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold text-dark">Messages</h1>

      <div className="grid h-[70vh] grid-cols-1 overflow-hidden rounded-2xl border border-mint-dark bg-white md:grid-cols-[320px_1fr]">
        {/* Conversation list */}
        <aside className="hidden border-r border-mint-dark md:block md:overflow-y-auto">
          <ChatList
            chats={chats}
            activeChatId={activeChatId}
            onSelect={selectChat}
          />
        </aside>

        {/* Active conversation */}
        <section className="flex flex-col">
          {activeChatId ? (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => {
                  const senderId =
                    typeof m.sender === "object"
                      ? (m.sender as User)._id
                      : m.sender;
                  return (
                    <ChatBubble
                      key={m._id}
                      content={m.content}
                      own={senderId === currentId}
                      createdAt={m.createdAt}
                    />
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <div className="flex items-center gap-2 border-t border-mint-dark p-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Type a message…"
                  className="flex-1 rounded-full border border-mint-dark bg-cream px-4 py-2.5 text-sm text-dark placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest/40"
                />
                <button
                  onClick={handleSend}
                  aria-label="Send message"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-white hover:bg-forest-deep"
                >
                  <Send size={18} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted">
              Select a conversation to start chatting.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
