"use client";

const REPLIES = [
  "Is this still available?",
  "What's your best price?",
  "Can we meet today?",
];

interface QuickRepliesProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

// Tappable canned messages that send immediately on click.
export default function QuickReplies({ onSend, disabled }: QuickRepliesProps) {
  return (
    <div className="flex flex-wrap gap-2 px-3 pt-3">
      {REPLIES.map((reply) => (
        <button
          key={reply}
          type="button"
          disabled={disabled}
          onClick={() => onSend(reply)}
          className="rounded-full border border-mint-dark bg-white px-3 py-1.5 text-xs font-medium text-mid transition-colors hover:border-forest hover:bg-mint hover:text-forest disabled:opacity-50"
        >
          {reply}
        </button>
      ))}
    </div>
  );
}
