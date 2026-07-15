import api from "@/lib/api";
import type { Chat, Message, MessageType } from "@/types";

export interface OfferPayload {
  amount?: number;
}

export interface MeetupPayload {
  date?: string;
  time?: string;
  location?: string;
}

/** GET /api/chats — the current user's conversations. */
export async function getMyChats(): Promise<Chat[]> {
  const { data } = await api.get<{ data: Chat[] }>("/chats");
  return data.data ?? [];
}

/** GET /api/chats/:id — a single conversation. */
export async function getChatById(id: string): Promise<Chat> {
  const { data } = await api.get<{ data: Chat }>(`/chats/${id}`);
  return data.data;
}

/** POST /api/chats — create (or return existing) chat for a book + seller. */
export async function createChat(
  bookId: string,
  sellerId: string
): Promise<Chat> {
  const { data } = await api.post<{ data: Chat }>("/chats", {
    bookId,
    sellerId,
  });
  return data.data;
}

/** GET /api/chats/unread-count — number of unread messages for the user. */
export async function getUnreadCount(): Promise<number> {
  const { data } = await api.get<{ data: { count: number } }>(
    "/chats/unread-count"
  );
  return data.data?.count ?? 0;
}

/** GET /api/chats/:id/messages — messages for a conversation. */
export async function getMessages(chatId: string): Promise<Message[]> {
  const { data } = await api.get<{ data: Message[] }>(
    `/chats/${chatId}/messages`
  );
  return data.data ?? [];
}

/** POST /api/chats/:id/messages — send a message. */
export async function sendMessage(
  chatId: string,
  content: string,
  messageType: MessageType = "text",
  offer?: OfferPayload,
  meetup?: MeetupPayload
): Promise<Message> {
  const { data } = await api.post<{ data: Message }>(
    `/chats/${chatId}/messages`,
    { content, messageType, offer, meetup }
  );
  return data.data;
}
