"use client";

import { useEffect, useRef } from "react";
import { cn, getInitials, timeAgo, formatDate } from "@/lib/utils";
import type { Message, User } from "@/types";

interface ChatWindowProps {
  messages: Message[];
  currentUserId?: string;
  typingUser?: string | null;
}

// Render the structured body of a message based on its type.
function MessageBody({ message }: { message: Message }) {
  if (message.messageType === "offer") {
    return (
      <span>
        💰 <strong>Offer:</strong> Rs. {message.offer?.amount ?? "—"}
        {message.content ? ` · ${message.content}` : ""}
      </span>
    );
  }
  if (message.messageType === "meetup_proposal") {
    const { date, time, location } = message.meetup ?? {};
    return (
      <span>
        📍 <strong>Meetup:</strong>{" "}
        {[formatDate(date), time, location].filter(Boolean).join(" · ") ||
          message.content}
      </span>
    );
  }
  return <span className="whitespace-pre-wrap break-words">{message.content}</span>;
}

export default function ChatWindow({
  messages,
  currentUserId,
  typingUser,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to the newest message (or the typing indicator).
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
      {messages.map((m) => {
        const sender = typeof m.sender === "object" ? (m.sender as User) : null;
        const senderId = sender?._id ?? (m.sender as string);
        const own = senderId === currentUserId;

        // System messages render centered and muted.
        if (m.messageType === "system") {
          return (
            <div key={m._id} className="text-center">
              <span className="rounded-full bg-mint px-3 py-1 text-[11px] text-muted">
                {m.content}
              </span>
            </div>
          );
        }

        return (
          <div
            key={m._id}
            className={cn("flex items-end gap-2", own ? "justify-end" : "justify-start")}
          >
            {!own && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-light text-[11px] font-semibold text-white">
                {getInitials(sender?.name)}
              </span>
            )}
            <div
              className={cn(
                "max-w-[75%] rounded-2xl px-4 py-2 text-sm",
                own
                  ? "rounded-br-sm bg-forest text-white"
                  : "rounded-bl-sm bg-mint text-dark"
              )}
            >
              <MessageBody message={m} />
              {m.createdAt && (
                <p
                  className={cn(
                    "mt-1 text-[10px]",
                    own ? "text-mint/80" : "text-muted"
                  )}
                >
                  {timeAgo(m.createdAt)}
                </p>
              )}
            </div>
          </div>
        );
      })}

      {typingUser && (
        <div className="px-2 text-xs italic text-muted">
          {typingUser} is typing…
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
