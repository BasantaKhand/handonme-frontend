import { create } from "zustand";
import type { Socket } from "socket.io-client";
import {
  connect as connectSocketIO,
  disconnect as disconnectSocketIO,
  joinChat as joinRoom,
  leaveChat as leaveRoom,
} from "@/lib/socket";
import {
  getMyChats,
  getChatById,
  createChat,
  getMessages,
  getUnreadCount,
  sendMessage as apiSendMessage,
  type OfferPayload,
  type MeetupPayload,
} from "@/lib/chatApi";
import {
  proposeMeetup as apiProposeMeetup,
  respondToMeetup as apiRespondMeetup,
  markComplete as apiMarkComplete,
  getChatMeetup,
} from "@/lib/meetupApi";
import type { Chat, Message, MessageType, Meetup } from "@/types";

interface ChatState {
  chats: Chat[];
  activeChat: Chat | null;
  activeChatId: string | null;
  messages: Message[];
  isLoading: boolean;
  socket: Socket | null;
  typingUser: string | null;
  unreadCount: number;
  listenersBound: boolean;
  activeMeetup: Meetup | null;

  fetchChats: () => Promise<void>;
  fetchChat: (chatId: string) => Promise<void>;
  fetchMessages: (chatId: string) => Promise<void>;
  fetchActiveMeetup: (chatId: string) => Promise<void>;
  fetchUnread: () => Promise<void>;
  openChat: (chatId: string) => Promise<void>;
  startChat: (bookId: string, sellerId: string) => Promise<Chat | null>;
  proposeMeetup: (
    chatId: string,
    date: string,
    time: string,
    location: string,
    safeSpot: boolean
  ) => Promise<Meetup | null>;
  respondMeetup: (action: "confirm" | "cancel") => Promise<Meetup | null>;
  markMeetupComplete: () => Promise<Meetup | null>;
  sendMessage: (
    chatId: string,
    content: string,
    messageType?: MessageType,
    offer?: OfferPayload,
    meetup?: MeetupPayload
  ) => Promise<Message | null>;
  addMessage: (message: Message) => void;
  connectSocket: () => void;
  disconnectSocket: () => void;
  clearUnread: () => void;
}

// The chat id a message belongs to (handles populated or raw refs).
const messageChatId = (message: Message): string =>
  typeof message.chat === "string"
    ? message.chat
    : (message.chat as { _id?: string })?._id ?? "";

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  activeChat: null,
  activeChatId: null,
  messages: [],
  isLoading: false,
  socket: null,
  typingUser: null,
  unreadCount: 0,
  listenersBound: false,
  activeMeetup: null,

  fetchChats: async () => {
    set({ isLoading: true });
    try {
      const chats = await getMyChats();
      set({ chats, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchChat: async (chatId) => {
    try {
      const chat = await getChatById(chatId);
      set({ activeChat: chat, activeChatId: chatId });
    } catch {
      set({ activeChat: null });
    }
  },

  fetchMessages: async (chatId) => {
    set({ isLoading: true });
    try {
      const messages = await getMessages(chatId);
      set({ messages, isLoading: false });
    } catch {
      set({ messages: [], isLoading: false });
    }
  },

  fetchActiveMeetup: async (chatId) => {
    try {
      const meetup = await getChatMeetup(chatId);
      // Only apply if still viewing this chat.
      if (get().activeChatId === chatId) set({ activeMeetup: meetup });
    } catch {
      /* ignore */
    }
  },

  fetchUnread: async () => {
    try {
      set({ unreadCount: await getUnreadCount() });
    } catch {
      /* ignore */
    }
  },

  // Select a conversation: load it, its messages, its meetup, and join the room.
  openChat: async (chatId) => {
    const previous = get().activeChatId;
    if (previous && previous !== chatId) leaveRoom(previous);
    set({ activeChatId: chatId, typingUser: null, activeMeetup: null });
    joinRoom(chatId);
    await Promise.all([
      get().fetchChat(chatId),
      get().fetchMessages(chatId),
      get().fetchActiveMeetup(chatId),
    ]);
    // Opening a chat marks its messages read on the server → refresh the badge.
    get().fetchUnread();
  },

  proposeMeetup: async (chatId, date, time, location, safeSpot) => {
    try {
      const meetup = await apiProposeMeetup(chatId, date, time, location, safeSpot);
      set({ activeMeetup: meetup });
      await get().fetchMessages(chatId); // surface the system message
      return meetup;
    } catch {
      return null;
    }
  },

  respondMeetup: async (action) => {
    const meetup = get().activeMeetup;
    if (!meetup) return null;
    try {
      const updated = await apiRespondMeetup(meetup._id, action);
      set({ activeMeetup: updated });
      if (get().activeChatId) await get().fetchMessages(get().activeChatId!);
      return updated;
    } catch {
      return null;
    }
  },

  markMeetupComplete: async () => {
    const meetup = get().activeMeetup;
    if (!meetup) return null;
    try {
      const updated = await apiMarkComplete(meetup._id);
      set({ activeMeetup: updated });
      if (get().activeChatId) await get().fetchMessages(get().activeChatId!);
      return updated;
    } catch {
      return null;
    }
  },

  startChat: async (bookId, sellerId) => {
    try {
      const chat = await createChat(bookId, sellerId);
      // Ensure it appears in the sidebar without a full refetch.
      const exists = get().chats.some((c) => c._id === chat._id);
      if (!exists) set({ chats: [chat, ...get().chats] });
      return chat;
    } catch {
      return null;
    }
  },

  sendMessage: async (chatId, content, messageType = "text", offer, meetup) => {
    try {
      const message = await apiSendMessage(
        chatId,
        content,
        messageType,
        offer,
        meetup
      );
      get().addMessage(message);
      return message;
    } catch {
      return null;
    }
  },

  addMessage: (message) => {
    const { messages, activeChatId, unreadCount } = get();
    const belongsToActive = messageChatId(message) === activeChatId;

    if (belongsToActive) {
      // De-dupe (socket may echo a message we already appended optimistically).
      if (!messages.some((m) => m._id === message._id)) {
        set({ messages: [...messages, message] });
      }
      // Meetup changes always post a system message — keep the card in sync
      // on both sides (proposed → confirmed → completed).
      if (message.messageType === "system") {
        get().fetchActiveMeetup(activeChatId!);
      }
    } else {
      // A message for a chat we're not viewing → bump the unread badge.
      set({ unreadCount: unreadCount + 1 });
    }
  },

  connectSocket: () => {
    const socket = connectSocketIO();
    set({ socket });
    if (get().listenersBound) return;

    socket.on("newMessage", (message: Message) => get().addMessage(message));
    socket.on("typing", ({ user }: { user: string }) =>
      set({ typingUser: user })
    );
    socket.on("stopTyping", () => set({ typingUser: null }));

    set({ listenersBound: true });
  },

  disconnectSocket: () => {
    disconnectSocketIO();
    set({ socket: null, listenersBound: false, typingUser: null });
  },

  clearUnread: () => set({ unreadCount: 0 }),
}));
