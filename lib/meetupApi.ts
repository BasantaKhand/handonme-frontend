import api from "@/lib/api";
import type { Meetup, SafeSpot } from "@/types";

/** POST /api/meetups — propose a meetup within a chat. */
export async function proposeMeetup(
  chatId: string,
  date: string,
  time: string,
  location: string,
  safeSpot: boolean
): Promise<Meetup> {
  const { data } = await api.post<{ data: Meetup }>("/meetups", {
    chatId,
    date,
    time,
    location,
    safeSpot,
  });
  return data.data;
}

/** PUT /api/meetups/:id/respond — confirm or cancel a proposed meetup. */
export async function respondToMeetup(
  meetupId: string,
  action: "confirm" | "cancel"
): Promise<Meetup> {
  const { data } = await api.put<{ data: Meetup }>(
    `/meetups/${meetupId}/respond`,
    { action }
  );
  return data.data;
}

/** PUT /api/meetups/:id/complete — mark the exchange complete for this user. */
export async function markComplete(meetupId: string): Promise<Meetup> {
  const { data } = await api.put<{ data: Meetup }>(
    `/meetups/${meetupId}/complete`,
    {}
  );
  return data.data;
}

/** GET /api/meetups/chat/:chatId — the latest meetup for a chat (or null). */
export async function getChatMeetup(chatId: string): Promise<Meetup | null> {
  const { data } = await api.get<{ data: Meetup | null }>(
    `/meetups/chat/${chatId}`
  );
  return data.data ?? null;
}

/** GET /api/meetups/safe-spots?city= — suggested safe meetup locations. */
export async function getSafeSpots(city?: string): Promise<SafeSpot[]> {
  const { data } = await api.get<{ data: SafeSpot[] }>("/meetups/safe-spots", {
    params: city ? { city } : {},
  });
  return data.data ?? [];
}
