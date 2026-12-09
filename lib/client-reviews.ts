import 'server-only';
import { randomUUID } from 'node:crypto';
import { database } from './store';

export const reviewStatuses = ['pending', 'published', 'hidden'] as const;
type ReviewStatus = typeof reviewStatuses[number];
type Review = { id: string; name: string; comment: string; rating: number; status: ReviewStatus };

export async function addReview(name: string, comment: string, rating: number) {
  await database().run('INSERT INTO client_reviews (id, name, comment, rating) VALUES (?, ?, ?, ?)',
    randomUUID(), name, comment, rating);
}

export function publishedReviews(limit: number) {
  return database().all<Pick<Review, 'id' | 'name' | 'comment' | 'rating'>>(
    "SELECT id, name, comment, rating FROM client_reviews WHERE status = 'published' ORDER BY created_at DESC, id DESC LIMIT ?", limit);
}

export function reviewsForModeration() {
  return database().all<Review>(
    "SELECT id, name, comment, rating, status FROM client_reviews ORDER BY (status = 'pending') DESC, created_at DESC, id DESC");
}

export function updateReviewStatus(id: string, status: ReviewStatus) {
  return database().run('UPDATE client_reviews SET status = ? WHERE id = ?', status, id);
}
