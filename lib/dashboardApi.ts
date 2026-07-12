import api from "@/lib/api";
import type { Book, Review, User } from "@/types";

export interface DashboardStats {
  totalExchanges: number;
  activeListings: number;
  totalListings: number;
  averageRating: number;
  totalSaved: number;
  unreadCount: number;
  recentMessages: {
    chatId: string;
    preview: string;
    lastMessageAt?: string;
    other?: User;
    book?: { _id: string; title: string } | null;
  }[];
}

export interface ExchangeHistoryItem {
  meetup: {
    _id: string;
    date: string;
    location: string;
    status: string;
    completedAt?: string;
  };
  book?: Book | null;
  otherUser?: User | null;
  reviewGiven?: Review | null;
  reviewReceived?: Review | null;
}

/** GET /api/users/dashboard */
export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<{ data: DashboardStats }>("/users/dashboard");
  return data.data;
}

/** GET /api/users/exchanges */
export async function getExchangeHistory(): Promise<ExchangeHistoryItem[]> {
  const { data } = await api.get<{ data: ExchangeHistoryItem[] }>(
    "/users/exchanges"
  );
  return data.data ?? [];
}

/** GET /api/users/wishlist */
export async function getWishlist(): Promise<Book[]> {
  const { data } = await api.get<{ data: Book[] }>("/users/wishlist");
  return data.data ?? [];
}

/** POST /api/users/wishlist/:bookId — returns updated wishlist (book ids). */
export async function addToWishlist(bookId: string): Promise<string[]> {
  const { data } = await api.post<{ data: string[] }>(
    `/users/wishlist/${bookId}`
  );
  return data.data ?? [];
}

/** DELETE /api/users/wishlist/:bookId — returns updated wishlist (book ids). */
export async function removeFromWishlist(bookId: string): Promise<string[]> {
  const { data } = await api.delete<{ data: string[] }>(
    `/users/wishlist/${bookId}`
  );
  return data.data ?? [];
}
