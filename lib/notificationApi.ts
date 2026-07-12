import api from "@/lib/api";

export type NotificationType =
  | "new_message"
  | "meetup_proposed"
  | "meetup_confirmed"
  | "exchange_complete"
  | "new_review";

export interface AppNotification {
  _id: string;
  user: string;
  type: NotificationType;
  title: string;
  message?: string;
  link?: string;
  read: boolean;
  relatedChat?: string;
  relatedMeetup?: string;
  createdAt?: string;
}

export interface NotificationsResult {
  notifications: AppNotification[];
  unreadCount: number;
}

/** GET /api/notifications */
export async function getNotifications(): Promise<NotificationsResult> {
  const { data } = await api.get<{ data: NotificationsResult }>(
    "/notifications"
  );
  return data.data ?? { notifications: [], unreadCount: 0 };
}

/** PUT /api/notifications/:id/read */
export async function markAsRead(id: string): Promise<void> {
  await api.put(`/notifications/${id}/read`);
}

/** PUT /api/notifications/read-all */
export async function markAllAsRead(): Promise<void> {
  await api.put("/notifications/read-all");
}
