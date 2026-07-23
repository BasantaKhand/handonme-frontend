"use client";

import { useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { emitTyping, emitStopTyping } from "@/lib/socket";
import { useChatStore } from "@/store/useChatStore";
import QuickReplies from "./QuickReplies";

interface ChatInputProps {
  chatId: string;
  userName: string;
  showQuickReplies?: boolean;
}

export default function ChatInput({
  chatId,
  userName,
  showQuickReplies = true,
}: ChatInputProps) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Emit "typing" on keystrokes, then "stopTyping" after a short pause.
  const handleChange = (value: string) => {
    setDraft(value);
    emitTyping(chatId, userName);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(
      () => emitStopTyping(chatId, userName),
      1200
    );
  };

  const submit = async (text: string) => {
    const content = text.trim();
    if (!content || sending) return;
    setDraft("");
    emitStopTyping(chatId, userName);
    setSending(true);
    await sendMessage(chatId, content);
    setSending(false);
  };

  return (
    <div className="border-t border-mint-dark">
      {showQuickReplies && <QuickReplies onSend={submit} disabled={sending} />}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
        className="flex items-center gap-2 p-3"
      >
        <input
          value={draft}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 rounded-full border border-mint-dark bg-cream px-4 py-2.5 text-sm text-dark placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest/40"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={sending}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-white transition-colors hover:bg-forest-deep disabled:opacity-50"
        >
          {sending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </form>
    </div>
  );
}
