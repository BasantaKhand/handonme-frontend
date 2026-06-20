import { create } from "zustand";
import api from "@/lib/api";
import type { Chat, Message } from "@/types";

interface ChatState {
  chats: Chat[];
  activeChatId: string | null;
  messages: Message[];
  loading: boolean;
  fetchChats: () => Promise<void>;
  selectChat: (chatId: string) => Promise<void>;
  sendMessage: (chatId: string, content: string) => Promise<Message | null>;
  addMessage: (message: Message) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  activeChatId: null,
  messages: [],
  loading: false,

  fetchChats: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get<{ data: Chat[] }>("/chats");
      set({ chats: data.data ?? [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  selectChat: async (chatId) => {
    set({ activeChatId: chatId, loading: true });
    try {
      const { data } = await api.get<{ data: Message[] }>(
        `/chats/${chatId}/messages`
      );
      set({ messages: data.data ?? [], loading: false });
    } catch {
      set({ messages: [], loading: false });
    }
  },

  sendMessage: async (chatId, content) => {
    try {
      const { data } = await api.post<{ data: Message }>(
        `/chats/${chatId}/messages`,
        { content }
      );
      const message = data.data;
      set({ messages: [...get().messages, message] });
      return message;
    } catch {
      return null;
    }
  },

  addMessage: (message) => {
    // Avoid duplicates when the socket echoes our own message back.
    if (get().messages.some((m) => m._id === message._id)) return;
    set({ messages: [...get().messages, message] });
  },
}));
