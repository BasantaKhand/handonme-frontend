import { cn, timeAgo } from "@/lib/utils";

interface ChatBubbleProps {
  content: string;
  own: boolean;
  createdAt?: string;
}

export default function ChatBubble({ content, own, createdAt }: ChatBubbleProps) {
  return (
    <div className={cn("flex", own ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2 text-sm",
          own
            ? "rounded-br-sm bg-forest text-white"
            : "rounded-bl-sm bg-mint text-dark"
        )}
      >
        <p className="whitespace-pre-wrap break-words">{content}</p>
        {createdAt && (
          <p
            className={cn(
              "mt-1 text-[10px]",
              own ? "text-mint/80" : "text-muted"
            )}
          >
            {timeAgo(createdAt)}
          </p>
        )}
      </div>
    </div>
  );
}
