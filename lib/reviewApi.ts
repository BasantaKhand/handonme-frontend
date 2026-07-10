import api from "@/lib/api";
import type { Review } from "@/types";

/** POST /api/reviews — review the other party after a completed exchange. */
export async function createReview(
  reviewedUser: string,
  rating: number,
  comment: string,
  meetupId: string
): Promise<Review> {
  const { data } = await api.post<{ data: Review }>("/reviews", {
    reviewedUser,
    rating,
    comment,
    meetupId,
  });
  return data.data;
}

/** GET /api/reviews/user/:userId — all reviews written about a user. */
export async function getUserReviews(userId: string): Promise<Review[]> {
  const { data } = await api.get<{ data: Review[] }>(`/reviews/user/${userId}`);
  return data.data ?? [];
}
