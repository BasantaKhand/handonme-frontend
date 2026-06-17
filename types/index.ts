// Shared TypeScript types for HandOnMe.
// These mirror the backend Mongoose models (handonme-backend/models).

export type VerificationBadge = "None" | "Email" | "Student" | "Trusted";

export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  location?: string;
  avatar?: string;
  isVerified?: boolean;
  verificationBadge?: VerificationBadge;
  rating?: number;
  totalExchanges?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type BookCondition = "Like New" | "Good" | "Fair" | "Worn";
export type ExchangeType = "Cash" | "Swap" | "Both" | "Free";
export type BookStatus = "Available" | "Reserved" | "Sold";

export interface Book {
  _id: string;
  title: string;
  author: string;
  edition?: string;
  subject?: string;
  description?: string;
  condition: BookCondition;
  price: number;
  exchangeType: ExchangeType;
  photos: string[];
  location?: string;
  coordinates?: { lat?: number; lng?: number };
  seller: User | string;
  status: BookStatus;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Message {
  _id: string;
  chat: string;
  sender: User | string;
  content: string;
  read: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Chat {
  _id: string;
  participants: User[];
  book?: Book | string;
  lastMessage?: Message | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment?: string;
  reviewer: User | string;
  reviewee: User | string;
  createdAt?: string;
}

// Standard API envelope used by the backend (utils/helpers.js).
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponse {
  token: string;
  user: User;
}
