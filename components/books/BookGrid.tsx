import BookCard from "./BookCard";
import { cn } from "@/lib/utils";
import type { Book } from "@/types";

interface BookGridProps {
  books: Book[];
  columns?: 3 | 4;
  emptyMessage?: string;
}

export default function BookGrid({
  books,
  columns = 4,
  emptyMessage,
}: BookGridProps) {
  if (!books.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-mint-dark bg-white py-16 text-center">
        <span className="text-4xl">📚</span>
        <p className="mt-3 text-sm text-muted">
          {emptyMessage || "No books found yet."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2",
        columns === 4 ? "lg:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-3"
      )}
    >
      {books.map((book) => (
        <BookCard key={book._id} book={book} />
      ))}
    </div>
  );
}
