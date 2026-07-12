import { io, type Socket } from "socket.io-client";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

// A single shared socket instance for the whole app.
let socket: Socket | null = null;

/** Get (creating if needed) the shared socket connection. */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ["websocket"],
      autoConnect: true,
    });
  }
  return socket;
}

/** Ensure the socket is connected and return it. */
export function connect(): Socket {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}

/** Fully tear down the shared socket. */
export function disconnect(): void {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

/** Join a personal room to receive notifications for this user. */
export function joinUser(userId: string): void {
  getSocket().emit("joinUser", userId);
}

/** Join a chat room to receive its realtime events. */
export function joinChat(chatId: string): void {
  getSocket().emit("joinChat", chatId);
}

/** Leave a chat room. */
export function leaveChat(chatId: string): void {
  getSocket().emit("leaveChat", chatId);
}

/** Notify the room that the given user is typing. */
export function emitTyping(chatId: string, user: string): void {
  getSocket().emit("typing", { chatId, user });
}

/** Notify the room that the given user stopped typing. */
export function emitStopTyping(chatId: string, user: string): void {
  getSocket().emit("stopTyping", { chatId, user });
}
